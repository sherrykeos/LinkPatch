import LinkRow from "./LinkRow";

export default function LinksTable({
  links,
  onLinkChange,
  selectedXref,
  onRowClick,
}) {
  return (
    <div className="bg-white p-6 rounded-xl shadow mt-6 overflow-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-3 text-left">Page</th>

            <th className="p-3 text-left">Current URL</th>

            <th className="p-3 text-left">New URL</th>
          </tr>
        </thead>

        <tbody>
          {links.map((link, index) => (
            <LinkRow
              key={link.xref}
              link={link}
              index={index}
              onChange={onLinkChange}
              isSelected={selectedXref === link.xref}
              onSelect={onRowClick}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
