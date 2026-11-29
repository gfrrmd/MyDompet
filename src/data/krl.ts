/**
 * Data stasiun KRL Commuter Line (estimasi).
 *
 * Jarak antarstasiun adalah perkiraan kasar, bukan data resmi KAI Commuter.
 * Tarif mengikuti aturan umum: Rp3.000 untuk 25 km pertama,
 * lalu tambah Rp1.000 untuk setiap 10 km berikutnya.
 */

export const TRANSJAKARTA_FARE = 3500;

/** Daftar stasiun per lintas: [nama stasiun, jarak kumulatif dalam km dari ujung lintas]. */
const LINES: { name: string; stops: [string, number][] }[] = [
  {
    name: "Bogor",
    stops: [
      ["Jakarta Kota", 0], ["Jayakarta", 1.2], ["Mangga Besar", 2.4], ["Sawah Besar", 3.5], ["Juanda", 4.9],
      ["Gondangdia", 7.0], ["Cikini", 8.2], ["Manggarai", 9.8], ["Tebet", 11.6], ["Cawang", 13.6],
      ["Duren Kalibata", 15.3], ["Pasar Minggu Baru", 16.7], ["Pasar Minggu", 18.2], ["Tanjung Barat", 20.6],
      ["Lenteng Agung", 22.2], ["Universitas Pancasila", 23.5], ["Universitas Indonesia", 25.2], ["Pondok Cina", 26.2],
      ["Depok Baru", 27.8], ["Depok", 29.4], ["Citayam", 33.7], ["Bojong Gede", 38.5], ["Cilebut", 43.5], ["Bogor", 54.0],
    ],
  },
  {
    name: "Cikarang",
    stops: [
      ["Manggarai", 0], ["Matraman", 2.0], ["Jatinegara", 3.9], ["Klender", 7.2], ["Buaran", 9.0], ["Klender Baru", 10.7],
      ["Cakung", 12.5], ["Kranji", 20.2], ["Bekasi", 23.4], ["Bekasi Timur", 26.0], ["Tambun", 28.7], ["Cibitung", 32.0],
      ["Metland Telaga Murni", 34.3], ["Cikarang", 38.0],
    ],
  },
  {
    name: "Lingkar",
    stops: [
      ["Manggarai", 0], ["Sudirman", 4.0], ["Karet", 5.5], ["Tanah Abang", 7.6], ["Duri", 11.4], ["Angke", 14.0],
      ["Kampung Bandan", 17.4], ["Rajawali", 20.1], ["Kemayoran", 21.4], ["Pasar Senen", 23.4], ["Gang Sentiong", 24.5],
      ["Kramat", 25.5], ["Pondok Jati", 27.4], ["Jatinegara", 28.9],
    ],
  },
  {
    name: "Tangerang",
    stops: [
      ["Duri", 0], ["Grogol", 2.8], ["Pesing", 4.6], ["Taman Kota", 6.4], ["Bojong Indah", 8.0], ["Rawa Buaya", 9.7],
      ["Kalideres", 12.0], ["Poris", 14.3], ["Batuceper", 16.6], ["Tanah Tinggi", 18.3], ["Tangerang", 20.0],
    ],
  },
  {
    name: "Rangkasbitung",
    stops: [
      ["Tanah Abang", 0], ["Palmerah", 2.4], ["Kebayoran", 6.3], ["Pondok Ranji", 12.0], ["Jurangmangu", 14.4],
      ["Sudimara", 16.4], ["Rawa Buntu", 19.0], ["Serpong", 21.3], ["Cisauk", 26.5], ["Cicayur", 29.4],
      ["Parung Panjang", 37.5], ["Cilejit", 42.7], ["Daru", 46.8], ["Tenjo", 51.7], ["Tigaraksa", 56.9],
      ["Cikoya", 61.0], ["Maja", 64.8], ["Citeras", 70.4], ["Rangkasbitung", 73.6],
    ],
  },
  {
    name: "Tanjung Priok",
    stops: [["Jakarta Kota", 0], ["Kampung Bandan", 2.3], ["Ancol", 5.9], ["Tanjung Priok", 8.9]],
  },
];

const graph = new Map<string, Map<string, number>>();
const stationLines = new Map<string, string[]>();

const link = (a: string, b: string, km: number) => {
  if (!graph.has(a)) graph.set(a, new Map());
  if (!graph.has(b)) graph.set(b, new Map());
  const cur = graph.get(a)!.get(b);
  if (cur === undefined || km < cur) {
    graph.get(a)!.set(b, km);
    graph.get(b)!.set(a, km);
  }
};

LINES.forEach((line) => {
  line.stops.forEach(([name, km], i) => {
    stationLines.set(name, [...(stationLines.get(name) ?? []), line.name]);
    if (i > 0) link(line.stops[i - 1][0], name, Math.abs(km - line.stops[i - 1][1]));
  });
});

export interface Station {
  name: string;
  lines: string;
}

export const STATIONS: Station[] = [...stationLines.entries()]
  .map(([name, lines]) => ({ name, lines: lines.join(" • ") }))
  .sort((a, b) => a.name.localeCompare(b.name, "id"));

/** Jarak terpendek antar dua stasiun (km), memakai Dijkstra pada graf lintas. */
const shortestKm = (from: string, to: string): number | null => {
  if (!graph.has(from) || !graph.has(to)) return null;
  const dist = new Map<string, number>([[from, 0]]);
  const done = new Set<string>();
  for (;;) {
    let cur: string | null = null;
    let best = Infinity;
    for (const [k, d] of dist) {
      if (!done.has(k) && d < best) {
        best = d;
        cur = k;
      }
    }
    if (cur === null) return null;
    if (cur === to) return best;
    done.add(cur);
    for (const [nb, w] of graph.get(cur)!) {
      const nd = best + w;
      if (nd < (dist.get(nb) ?? Infinity)) dist.set(nb, nd);
    }
  }
};

export const krlFare = (km: number): number => {
  const extra = Math.max(0, Math.ceil(km) - 25);
  return 3000 + Math.ceil(extra / 10) * 1000;
};

export interface KrlRoute {
  km: number;
  fare: number;
}

export const krlRoute = (from: string, to: string): KrlRoute | null => {
  if (!from || !to || from === to) return null;
  const km = shortestKm(from, to);
  return km === null ? null : { km: Math.ceil(km), fare: krlFare(km) };
};
