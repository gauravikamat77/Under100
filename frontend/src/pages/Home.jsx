const products = [
  { id: 1, name: "Mobile Stand", price: 99 },
  { id: 2, name: "Notebook", price: 50 },
  { id: 3, name: "Pen Pack", price: 30 },
  { id: 4, name: "Earphone Case", price: 100 },
]

export default function Home() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">All Products under ₹100</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(p => (
          <div
            key={p.id}
            className="border rounded-lg p-4 shadow hover:shadow-lg transition"
          >
            <h2 className="font-semibold text-lg">{p.name}</h2>
            <p className="text-green-600 font-bold">₹{p.price}</p>

            <button className="mt-3 w-full bg-green-500 text-white py-2 rounded hover:bg-green-600">
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
