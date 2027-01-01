var cooling = {heat: 2766, working: 3, load: 46, inlet: 22, outlet: 26,
  chillers: [1, 1, 1],
  temps: [
    {name: "DC-SRV-001", temp: 30, online: 1},
    {name: "DC-SRV-002", temp: 33, online: 1},
    {name: "DC-SRV-003", temp: 34, online: 1},
    {name: "DC-SRV-004", temp: 38, online: 1},
    {name: "DC-SRV-005", temp: 25, online: 0},
    {name: "server", temp: 39, online: 1},
    {name: "firwall", temp: 40, online: 1},
  ],
  scenarios: [
    {working: 3, load: 46, outlet: 26, minutes: -1, shutdown: []},
    {working: 2, load: 69, outlet: 28, minutes: -1, shutdown: []},
    {working: 1, load: 138, outlet: 35, minutes: 6, shutdown: ["firwall","server",]},
    {working: 0, load: 999, outlet: 40, minutes: 1, shutdown: ["firwall","server","DC-SRV-004","DC-SRV-003","DC-SRV-002","DC-SRV-001",]},
  ]};
