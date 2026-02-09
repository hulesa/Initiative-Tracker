export const styles = {
  container: {
    padding: "1rem",
    fontFamily: "Arial, sans-serif",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    borderBottom: "1px solid #e5e7eb",
    backgroundColor: "#f9fafb",
    padding: "1rem 2rem",
  },

  main: {
    display: "flex",
    justifyContent: "flex-start",
    marginTop: "1.5rem",
  },

  content: {
    width: "100%",
    maxWidth: "500px",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },

  addButton: {
    padding: "0.5rem",
    cursor: "pointer",
    alignSelf: "flex-start",
  },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },

  itemCard: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.5rem 0.75rem",
    border: "1px solid #ccc",
    borderRadius: "8px",
    background: "#fff",
  },

  imageLabel: {
    cursor: "pointer",
    flexShrink: 0,
  },

  image: {
    width: "50px",
    height: "50px",
    objectFit: "cover",
    borderRadius: "4px",
  },

  deleteButton: {
    cursor: "pointer",
    background: "none",
    border: "none",
    fontSize: "1.2rem",
    flexShrink: 0,
  },

  text: {
    cursor: "pointer",
    wordBreak: "break-word",
  },

  input: {
    fontSize: "1rem",
    padding: "0.2rem",
    width: "100%",
  },

  userBox: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },

  button: {
    cursor: "pointer",
    padding: "0.3rem 0.7rem",
    borderRadius: "4px",
    border: "1px solid #ccc",
    backgroundColor: "#fff",
  },
};
