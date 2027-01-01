var security = {score: 85, firewall: 1, blocked: 101, passed: 3,
  ports: [
    {number: 22, service: "SSH", open: 1, risky: 0},
    {number: 80, service: "HTTP", open: 1, risky: 0},
    {number: 443, service: "HTTPS", open: 1, risky: 0},
    {number: 3389, service: "RDP", open: 1, risky: 1},
    {number: 23, service: "Telnet", open: 0, risky: 1},
    {number: 3306, service: "MySQL", open: 0, risky: 1},
  ],
  events: [
    {time: "20:39:29", ip: "95.79.200.155", type: "Port Scan", port: 3389, blocked: 1},
    {time: "20:39:26", ip: "154.109.56.60", type: "Wrong Password", port: 80, blocked: 1},
    {time: "20:39:13", ip: "121.187.26.107", type: "Traffic Flood (DDoS)", port: 22, blocked: 1},
    {time: "20:38:58", ip: "118.9.200.54", type: "Malware", port: 23, blocked: 1},
    {time: "20:38:44", ip: "145.189.206.146", type: "Wrong Password", port: 3306, blocked: 1},
    {time: "20:38:37", ip: "191.137.111.13", type: "Malware", port: 3306, blocked: 1},
    {time: "20:38:33", ip: "168.169.119.122", type: "Wrong Password", port: 80, blocked: 1},
    {time: "20:38:31", ip: "187.175.90.87", type: "Traffic Flood (DDoS)", port: 3306, blocked: 1},
  ]};
