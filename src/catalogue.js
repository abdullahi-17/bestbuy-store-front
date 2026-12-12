const departments = ['Computers', 'Gaming', 'Audio', 'Televisions']

export function category(product) {
  // Until Rust supplies a category, IDs 1–12 are grouped in threes.
  return product.category || departments[Math.floor((product.id - 1) / 3)] || 'Other'
}

const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })
export const price = value => currency.format(value) + ' CAD'

export function selectProducts(products, query) {
  const words = String(query.q || '').toLowerCase().trim().split(/\s+/)
  const matches = products.filter(product => {
    const department = category(product)
    if (query.category && department !== query.category) return false
    const text = [product.name, product.description, department].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
  if (query.sort === 'asc') matches.sort((a, b) => a.price - b.price)
  if (query.sort === 'desc') matches.sort((a, b) => b.price - a.price)
  return matches
}
