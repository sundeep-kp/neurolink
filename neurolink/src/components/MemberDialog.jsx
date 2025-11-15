export default function MemberDialog({ selectedMember, onClose }) {
  if (!selectedMember) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.6)",
        display: "flex",
        alignItems: "flex-start",   // shift vertical anchor to top
        justifyContent: "center",
        zIndex: 9999,
        paddingTop: "80px",        // offset downward
      }}
      onClick={onClose}
    >
      <div
        style={{
            position: "relative",
    top: "100px", // this WILL move it down
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    minWidth: "280px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={`/images/${selectedMember.id}.jpg`}
          style={{
            width: "200px",
            borderRadius: "10px",
            marginBottom: "15px",
            objectFit: "cover",
          }}
        />

        <h2>{selectedMember.name}</h2>
        <p>Relation: {selectedMember.relation}</p>
        <p>Phone: {selectedMember.phone_number}</p>

        <button
          onClick={onClose}
          style={{
            marginTop: "15px",
            padding: "8px 12px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
