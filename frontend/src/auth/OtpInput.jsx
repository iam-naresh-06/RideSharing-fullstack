export default function OtpInput({ value, onChange }) {
  return (
    <div className="otp-grid">
      {[...Array(6)].map((_, i) => (
        <input
          key={i}
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => {
            const v = value.split("");
            v[i] = e.target.value;
            onChange(v.join(""));
          }}
        />
      ))}
    </div>
  );
}