import React from "react";

const Skeleton = ({ className = "", style = {} }) => {
  return (
    <div
      className={`skeleton-base ${className}`}
      style={{
        background: "#f3f4f6",
        backgroundImage: "linear-gradient(90deg, #f3f4f6 0px, #e5e7eb 40px, #f3f4f6 80px)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.5s infinite linear",
        borderRadius: "4px",
        height: "20px",
        width: "100%",
        ...style
      }}
    />
  );
};

export default Skeleton;

// Add this to your global CSS or include it in a style tag in the dashboard
// @keyframes shimmer {
//   0% { background-position: -200% 0; }
//   100% { background-position: 200% 0; }
// }
