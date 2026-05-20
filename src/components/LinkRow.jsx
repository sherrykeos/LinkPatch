export default function LinkRow({
  link,
  index,
  onChange,
  isSelected,
  onSelect,
}) {
  return (
    <tr
      className={`border-b cursor-pointer transition ${
        isSelected ? "bg-blue-50" : "hover:bg-gray-50"
      }`}
      onClick={() => onSelect?.(link.xref)}
    >
      <td className="p-3">{link.page}</td>

      <td className="p-3 text-sm">{link.url}</td>

      <td className="p-3">
        <input
          type="text"
          value={link.new_url || link.url}
          onChange={(e) => onChange(index, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          className="border p-2 w-full rounded"
        />
      </td>
    </tr>
  );
}
