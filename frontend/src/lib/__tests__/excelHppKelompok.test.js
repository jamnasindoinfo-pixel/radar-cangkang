import { describe, expect, it } from 'vitest'
import { barisExcel } from '../rekeningKoran.js'

// Data fiktif: nama vendor contoh, bukan transaksi sungguhan.
const r = (tgl, ket, nominal) => ({ tgl, ket, nominal, arah: 'D', kategori: 'vendor', bank: 'BRI', rekening: '1234' })

describe('Excel HPP dikelompokkan per nama', () => {
  it('nama beda huruf besar, ber-PT, terpotong, atau salah ketik satu huruf jadi satu kelompok dengan subtotal', () => {
    const hpp = [
      r('05/01/2025', 'ANDALAS WISATA', 100), r('02/01/2025', 'Andalas Wisata Pt', 200),
      r('03/01/2025', 'Samudra Kencana Muli', 50), r('04/01/2025', 'Samudra Kencana Mulia Pt', 70),
      r('06/01/2025', 'Bintang Laelatul', 30), r('07/01/2025', 'Bintang Laelatol', 20),
      r('08/01/2025', 'Cahaya Timur', 10),
    ]
    const lembar = barisExcel({ pendapatan: { rows: [] }, hpp: { rows: hpp }, beban: null }).find(l => l.nama === 'HPP')
    const teks = lembar.baris.slice(1).map(b => [b[0]?.v === 'Total' ? 'Total' : (b[1]?.v ?? b[1]), b[2]?.v ?? b[2], b[4]])
    expect(teks).toEqual([
      ['Andalas Wisata Pt', 200, 'ANDALAS WISATA PT'], ['ANDALAS WISATA', 100, 'ANDALAS WISATA PT'], ['Total', 300, ''],
      ['Samudra Kencana Muli', 50, 'SAMUDRA KENCANA MULIA PT'], ['Samudra Kencana Mulia Pt', 70, 'SAMUDRA KENCANA MULIA PT'], ['Total', 120, ''],
      ['Bintang Laelatul', 30, 'BINTANG LAELATUL'], ['Bintang Laelatol', 20, 'BINTANG LAELATUL'], ['Total', 50, ''],
      ['Cahaya Timur', 10, 'CAHAYA TIMUR'],
      ['7 transaksi', 480, ''],
    ])
    expect(lembar.baris.at(-1)[2].rumus).toBe('SUBTOTAL(9,C2:C11)')
  })
})
