export const C = {
  bg:   "#0b0d12",
  surf: "#13151c",
  card: "#1a1d26",
  border:"#252830",
  acc:  "#f5c518",
  accD: "#c49d12",
  tx:   "#edf0f8",
  txS:  "#7c8299",
  ok:   "#3ecf7e",
  err:  "#f56565",
  info: "#60a5fa",
  warn: "#fb923c",
};

export const PARKINGS = [
  { id:1, name:"Parqueadero La Candelaria", addr:"Cra 7 #14-23, La Candelaria", dist:"0.3 km", price:4500, total:40, avail:12, rating:4.5 },
  { id:2, name:"Parking Las Nieves",        addr:"Cl 19 #5-40, Santa Fe",        dist:"0.8 km", price:3800, total:25, avail:4,  rating:4.2 },
  { id:3, name:"AutoPark Chapinero",        addr:"Cra 13 #56-10, Chapinero",     dist:"2.1 km", price:5000, total:60, avail:28, rating:4.7 },
];

export const SENSORS = [
  { id:"S01", zone:"Zona A", spaces:10, occ:8,  online:true  },
  { id:"S02", zone:"Zona B", spaces:10, occ:3,  online:true  },
  { id:"S03", zone:"Zona C", spaces:10, occ:10, online:false },
  { id:"S04", zone:"Zona D", spaces:10, occ:6,  online:true  },
];

export const USERS = [
  { id:1, name:"Carlos Martínez", email:"carlos@email.com", role:"Cliente",  status:"Activo"   },
  { id:2, name:"Ana Gómez",       email:"ana@email.com",    role:"Cliente",  status:"Activo"   },
  { id:3, name:"Luis Peña",       email:"luis@email.com",   role:"Operador", status:"Inactivo" },
];

export const pesos = (n) => `$${n.toLocaleString("es-CO")}`;

export const mkSpaces = (total, avail) =>
  Array.from({ length: total }, (_, i) => {
    const n = i + 1;
    const status =
      n <= total - avail - 3 ? "occupied"
      : n === total - avail - 2 || n === total - avail - 1 ? "reserved"
      : "available";
    return { id: n, label: `A${String(n).padStart(2, "0")}`, status };
  });
