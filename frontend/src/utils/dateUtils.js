/**
 * Formats a date string to DD-MM-YYYY hh:mm A
 * Safely handles MySQL DATE and DATETIME formats without timezone skewing.
 */
export const formatDateTime = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
        let parsedStr = dateStr;
        
        if (typeof dateStr === 'string') {
            // Fix MySQL DATETIME to ISO format for cross-browser parsing (Safari)
            if (dateStr.includes(' ') && !dateStr.includes('T')) {
                parsedStr = dateStr.replace(' ', 'T');
            } 
            // Fix MySQL DATE to parse as local midnight instead of UTC
            else if (dateStr.length === 10 && dateStr.includes('-')) {
                parsedStr = `${dateStr}T00:00:00`;
            }
        }
        
        const date = new Date(parsedStr);
        if (isNaN(date.getTime())) return dateStr;

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        // If original string was just a date (YYYY-MM-DD), only return DD-MM-YYYY
        if (typeof dateStr === 'string' && dateStr.length === 10) {
            return `${day}-${month}-${year}`;
        }

        let hours = date.getHours();
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        const strTime = String(hours).padStart(2, '0') + ':' + minutes + ' ' + ampm;

        return `${day}-${month}-${year} ${strTime}`;
    } catch (e) {
        return dateStr;
    }
};
