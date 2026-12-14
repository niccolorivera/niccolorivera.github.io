import type { Project } from '../../content'

export function DataTable({ table }: { table: NonNullable<Project['table']> }) {
  return (
    <table className="data-table">
      <caption className="label">{table.caption}</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="sr-only">Misura</span>
          </th>
          {table.columns.map((column) => (
            <th key={column} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map(([name, ...values]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {values.map((value, index) => (
              <td key={table.columns[index]}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
