// ExportarCombinacionPDF.jsx
// ---------------------------------------------------------------
// Exporta cada registro de la Combinacion de datos (Data Merge) de
// InDesign como un PDF independiente, nombrado con:
//    NombreDelDocumento_<Campo1>_<Campo2>_<Numero>.pdf
// (por ejemplo: Diploma_JPG_001.pdf)
//
// Uso:
//   1. Abre en InDesign el documento que ya tiene la combinacion de
//      datos configurada (con su CSV/TXT como origen).
//   2. Ventana > Utilidades > Scripts > Usuario > doble clic en este
//      script.
//   3. Elige el archivo de datos (el mismo CSV/TXT), los campos para
//      el nombre, el ajuste PDF y la carpeta de salida.
// ---------------------------------------------------------------
#target indesign

(function () {
    if (app.documents.length === 0) {
        alert("Abre primero el documento de InDesign con la combinacion de datos.");
        return;
    }
    var doc = app.activeDocument;
    var dm = doc.dataMergeProperties;

    if (!dm.dataMergeFields || dm.dataMergeFields.length === 0) {
        alert("Este documento no tiene una combinacion de datos configurada.\n" +
              "Ventana > Utilidades > Combinacion de datos > Seleccionar origen de datos.");
        return;
    }

    // ---------- 1. Leer el archivo de datos ----------
    var dataFile = File.openDialog("Selecciona el archivo de datos (CSV o TXT) de la combinacion",
                                   "*.csv;*.txt", false);
    if (!dataFile) return;

    var rows = readDataFile(dataFile);
    if (rows.length < 2) {
        alert("No se encontraron registros en el archivo de datos.");
        return;
    }
    var headers = rows[0];
    for (var h = 0; h < headers.length; h++) headers[h] = headers[h].replace(/^@/, ""); // campos de imagen
    var records = rows.slice(1);

    // ---------- 2. Dialogo de opciones ----------
    var docName = doc.name.replace(/\.indd$/i, "");
    var presets = [];
    for (var p = 0; p < app.pdfExportPresets.length; p++) presets.push(app.pdfExportPresets[p].name);

    var NONE = "(ninguno)";
    var fieldChoices = [NONE].concat(headers);

    var w = new Window("dialog", "Exportar combinacion a PDFs");
    w.alignChildren = "fill";

    var g0 = w.add("group"); g0.add("statictext", undefined, "Nombre base:");
    var baseTxt = g0.add("edittext", undefined, docName); baseTxt.characters = 30;

    var g1 = w.add("group"); g1.add("statictext", undefined, "Campo 1 (siglas):");
    var dd1 = g1.add("dropdownlist", undefined, fieldChoices);
    dd1.selection = guessField(headers, ["initials", "siglas", "iniciales", "sigla", "initial"]) + 1;

    var g2 = w.add("group"); g2.add("statictext", undefined, "Campo 2 (opcional):");
    var dd2 = g2.add("dropdownlist", undefined, fieldChoices);
    dd2.selection = 0;

    var numChk = w.add("checkbox", undefined, "Agregar numero de registro (001, 002...)");
    numChk.value = true;

    var g3 = w.add("group"); g3.add("statictext", undefined, "Separador:");
    var sepTxt = g3.add("edittext", undefined, "_"); sepTxt.characters = 3;

    var g4 = w.add("group"); g4.add("statictext", undefined, "Ajuste PDF:");
    var ddPdf = g4.add("dropdownlist", undefined, presets);
    var defIdx = 0;
    for (var q = 0; q < presets.length; q++) if (/Alta calidad|High Quality/i.test(presets[q])) { defIdx = q; break; }
    ddPdf.selection = defIdx;

    var g5 = w.add("group");
    var outFolder = doc.saved ? doc.filePath : Folder.desktop;
    var folderLbl = g5.add("statictext", undefined, decodeURI(outFolder.fsName)); folderLbl.characters = 35;
    var folderBtn = g5.add("button", undefined, "Carpeta...");
    folderBtn.onClick = function () {
        var f = Folder.selectDialog("Carpeta donde guardar los PDFs");
        if (f) { outFolder = f; folderLbl.text = decodeURI(f.fsName); }
    };

    var preview = w.add("statictext", undefined, "", { multiline: false });
    function updatePreview() { preview.text = "Ejemplo: " + buildName(0) + ".pdf"; }
    dd1.onChange = dd2.onChange = numChk.onClick = updatePreview;
    baseTxt.onChanging = sepTxt.onChanging = updatePreview;

    var btns = w.add("group"); btns.alignment = "right";
    btns.add("button", undefined, "Cancelar", { name: "cancel" });
    btns.add("button", undefined, "Exportar", { name: "ok" });

    function fieldIndex(dd) { return dd.selection ? dd.selection.index - 1 : -1; }
    function buildName(i) {
        var sep = sepTxt.text;
        var parts = [baseTxt.text];
        var f1 = fieldIndex(dd1), f2 = fieldIndex(dd2);
        if (f1 >= 0 && records[i][f1]) parts.push(records[i][f1]);
        if (f2 >= 0 && records[i][f2]) parts.push(records[i][f2]);
        if (numChk.value) parts.push(pad(i + 1, String(records.length).length < 3 ? 3 : String(records.length).length));
        return cleanName(parts.join(sep));
    }
    updatePreview();

    if (w.show() !== 1) return;

    // ---------- 3. Exportar registro por registro ----------
    var preset = app.pdfExportPresets.itemByName(ddPdf.selection.text);
    var prefs = dm.dataMergePreferences;
    var oldSel = prefs.recordSelection, oldRange = prefs.recordRange;

    var used = {}, ok = 0, errors = [];
    var pw = new Window("palette", "Exportando...");
    var bar = pw.add("progressbar", undefined, 0, records.length); bar.preferredSize.width = 300;
    var lbl = pw.add("statictext", undefined, ""); lbl.characters = 40;
    pw.show();

    for (var i = 0; i < records.length; i++) {
        var name = buildName(i);
        if (used[name.toLowerCase()]) name += sepTxt.text + (i + 1); // evita sobreescribir duplicados
        used[name.toLowerCase()] = true;

        lbl.text = (i + 1) + " / " + records.length + "  " + name;
        bar.value = i + 1; pw.update();

        try {
            prefs.recordSelection = RecordSelection.RANGE;
            prefs.recordRange = String(i + 1);
            dm.exportFile(new File(outFolder.fsName + "/" + name + ".pdf"), preset);
            ok++;
        } catch (e) {
            errors.push("Registro " + (i + 1) + ": " + e.message);
        }
    }
    pw.close();

    try { prefs.recordSelection = oldSel; prefs.recordRange = oldRange; } catch (e2) {}

    var msg = "Listo: " + ok + " PDF(s) en\n" + decodeURI(outFolder.fsName);
    if (errors.length) msg += "\n\nErrores:\n" + errors.slice(0, 10).join("\n");
    alert(msg);

    // ---------- Utilidades ----------
    function pad(n, len) { var s = String(n); while (s.length < len) s = "0" + s; return s; }

    function cleanName(s) {
        return s.replace(/[\/\\:\*\?"<>\|\r\n\t]/g, "").replace(/^\s+|\s+$/g, "");
    }

    function guessField(hdrs, names) {
        for (var a = 0; a < hdrs.length; a++)
            for (var b = 0; b < names.length; b++)
                if (hdrs[a].toLowerCase().replace(/^\s+|\s+$/g, "") === names[b]) return a;
        return -1;
    }

    function readDataFile(f) {
        // Detectar codificacion (UTF-16 si tiene BOM, si no UTF-8)
        f.encoding = "BINARY"; f.open("r"); var head = f.read(2); f.close();
        var c0 = head.charCodeAt(0), c1 = head.charCodeAt(1);
        f.encoding = ((c0 === 0xFF && c1 === 0xFE) || (c0 === 0xFE && c1 === 0xFF)) ? "UTF16" : "UTF-8";
        f.open("r"); var text = f.read(); f.close();
        text = text.replace(/^﻿/, "");

        // Delimitador: tabulador para .txt (o si la 1a linea tiene tabs), si no coma/punto y coma
        var firstLine = text.split(/\r\n|\r|\n/)[0];
        var delim = ",";
        if (/\.txt$/i.test(f.name) || firstLine.indexOf("\t") >= 0) delim = "\t";
        else if (firstLine.split(";").length > firstLine.split(",").length) delim = ";";

        return parseDelimited(text, delim);
    }

    function parseDelimited(text, delim) {
        var out = [], row = [], field = "", inQ = false;
        for (var k = 0; k < text.length; k++) {
            var ch = text.charAt(k);
            if (inQ) {
                if (ch === '"') {
                    if (text.charAt(k + 1) === '"') { field += '"'; k++; }
                    else inQ = false;
                } else field += ch;
            } else if (ch === '"') {
                inQ = true;
            } else if (ch === delim) {
                row.push(field); field = "";
            } else if (ch === "\r" || ch === "\n") {
                if (ch === "\r" && text.charAt(k + 1) === "\n") k++;
                row.push(field); field = "";
                if (row.join("") !== "") out.push(row);
                row = [];
            } else field += ch;
        }
        row.push(field);
        if (row.join("") !== "") out.push(row);
        return out;
    }
})();
