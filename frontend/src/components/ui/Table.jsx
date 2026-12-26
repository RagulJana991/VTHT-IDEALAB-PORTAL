function Table({ columns, data }) {
  return (
    <div style={{ width: "100%", overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <table
        style={{
          width: "100%",
          minWidth: "650px",
          borderCollapse: "collapse",
          backgroundColor: "#ffffff",
        }}
      >
        <thead>
          <tr>
            {columns.map((col, index) => {
              const isObject = typeof col === "object" && col !== null;
              const title = isObject ? col.title : col;
              const align = isObject ? col.align || "left" : "left";
              const width = isObject ? col.width : "auto";

              return (
                <th
                  key={index}
                  style={{
                    textAlign: align,
                    width: width,
                    padding: "10px",
                    fontWeight: "600",
                  }}
                >
                  {title}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ padding: "12px", color: "#6b7280" }}
              >
                No data available
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={index}>
                {row.map((cell, i) => {
                  const col = columns[i];
                  const isObject = typeof col === "object" && col !== null;
                  const align = isObject ? col.align || "left" : "left";

                  return (
                    <td
                      key={i}
                      style={{
                        padding: "10px",
                        textAlign: align,
                        verticalAlign: "middle", // Added for better vertical alignment generally
                      }}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
