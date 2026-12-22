import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

const compactCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const categoryColors = [
  '#3979ed',
  '#62a7e8',
  '#63b7a2',
  '#f0b45a',
  '#9b83dc',
  '#e77f85',
  '#6c829e',
  '#b1bdcc',
]

function ExpenseCategoryChart({ categoryTotals }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={categoryTotals}
        margin={{ top: 8, right: 12, left: 8, bottom: 4 }}
      >
        <CartesianGrid
          stroke="#edf1f6"
          strokeDasharray="3 3"
          vertical={false}
        />
        <XAxis
          axisLine={false}
          dataKey="category"
          tick={{ fill: '#7e8ba0', fontSize: 10 }}
          tickLine={false}
        />
        <YAxis
          axisLine={false}
          tick={{ fill: '#98a2b1', fontSize: 10 }}
          tickFormatter={(value) =>
            compactCurrencyFormatter.format(Number(value))
          }
          tickLine={false}
          width={64}
        />
        <Tooltip
          contentStyle={{
            border: '1px solid #e5eaf1',
            borderRadius: 9,
            boxShadow: '0 8px 22px rgba(26,44,75,.1)',
            fontSize: 12,
          }}
          formatter={(value) => [
            currencyFormatter.format(Number(value)),
            'Spending',
          ]}
          cursor={{ fill: '#f3f6fb' }}
        />
        <Bar dataKey="amount" radius={[5, 5, 0, 0]} maxBarSize={42}>
          {categoryTotals.map((category, index) => (
            <Cell
              key={category.category}
              fill={categoryColors[index % categoryColors.length]}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export default ExpenseCategoryChart
