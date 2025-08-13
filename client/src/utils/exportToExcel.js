import * as XLSX from 'xlsx';

// Exports the provided data to an Excel (.xlsx) file.
export function exportToExcel(data) {
    console.log("Exporting data to Excel...", data);
    let valid = false;
    let fileName = "";
    const xlsxRegex = /^[a-zA-Z0-9_\-]+\.xlsx$/; // No spaces allowed, must end with .xlsx

    while (!valid) {
        fileName = prompt("Enter the file name for the Excel export:", "your_data.xlsx");
        if (fileName === null) {
            // User clicked cancel
            return;
        }
        if (!fileName) {
            alert("File name cannot be empty.");
            continue;
        }
        if (!xlsxRegex.test(fileName)) {
            alert("Please provide a valid Excel file name (letters, numbers, dashes, underscores only, no spaces, ending with .xlsx, e.g., myfile.xlsx).");
            continue;
        }
        valid = true;
    }

    // Convert data to worksheet and workbook
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Write file
    XLSX.writeFile(workbook, fileName);
}