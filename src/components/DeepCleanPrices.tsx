export const DEEP_CLEAN_PRICES = [
  ['Studio or 1 bed', 'from £170'],
  ['2 bed', 'from £220'],
  ['3 bed', 'from £290'],
  ['Inside oven', '£40 extra'],
];

export default function DeepCleanPrices() {
  return (
    <section id="prices" className="py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <h2 className="font-cinzel !text-3xl font-bold text-[#001F3F] mb-6">Deep Clean Starting Prices</h2>
        <table className="w-full text-left">
          <tbody>
            {DEEP_CLEAN_PRICES.map(([size, price]) => (
              <tr key={size} className="border-b border-gray-200">
                <th scope="row" className="py-4 font-semibold text-[#001F3F]">{size}</th>
                <td className="py-4 text-right text-gray-700">{price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-gray-700">These are starting prices. We confirm your final price after seeing photos.</p>
      </div>
    </section>
  );
}
