export interface BranchLocation {
  branchId: string;
  code: string;
  label: string;
  city: string;
  kelurahan: string;
  streetRef: string;
  lat: number;
  lon: number;
  bmkgAdm4: string;
}

// Fixed branch reference points. Lunar uses a city coordinate pending storefront confirmation.
export const ALL_BRANCH_LOCATIONS: BranchLocation[] = [
  {
    branchId: "purwokerto",
    code: "PWT",
    label: "Purwokerto",
    city: "Purwokerto",
    kelurahan: "Bancarkembar, Purwokerto Utara",
    streetRef: "Jl. Prof. Dr. HR Boenyamin No. 78",
    lat: -7.4122,
    lon: 109.244,
    bmkgAdm4: "33.02.27.1002",
  },
  {
    branchId: "purbalingga",
    code: "PBG",
    label: "Purbalingga",
    city: "Purbalingga",
    kelurahan: "Purbalingga Lor, Purbalingga",
    streetRef: "Jl. Jenderal Soedirman No. 112",
    lat: -7.3849,
    lon: 109.3582,
    bmkgAdm4: "33.03.05.1011",
  },
  {
    branchId: "cilacap",
    code: "CLP",
    label: "Cilacap",
    city: "Cilacap",
    kelurahan: "Sidanegara, Cilacap Tengah",
    streetRef: "Jl. Gatot Subroto No. 45",
    lat: -7.71,
    lon: 109.0159,
    bmkgAdm4: "33.01.22.1003",
  },
  {
    branchId: "wonosobo",
    code: "WNS",
    label: "Wonosobo",
    city: "Wonosobo",
    kelurahan: "Jaraksari, Wonosobo",
    streetRef: "Jl. Ahmad Yani No. 89",
    lat: -7.3612,
    lon: 109.9032,
    bmkgAdm4: "33.07.09.1004",
  },
  {
    branchId: "lunar_tegal",
    code: "TGL",
    label: "Lunar Tegal",
    city: "Tegal",
    kelurahan: "Acuan BMKG Pesurungan Kidul, Tegal Barat",
    streetRef: "Jl. Werkudoro, Ruko Langon Square No. 2, Tegal Timur",
    lat: -6.8694,
    lon: 109.1402,
    bmkgAdm4: "33.76.01.1001",
  },
];
