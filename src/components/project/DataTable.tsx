import type { Project } from '../../content'
import { useI18n } from '../../i18n/useI18n'

export function DataTable({ table }: { table: NonNullable<Project['table']> }) {
  const { t } = useI18n()

  return (
    <table className="data-table">
      <caption className="label">{table.caption}</caption>
      <thead>
        <tr>
          <th scope="col">
            <span className="sr-only">{t.measure}</span>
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
