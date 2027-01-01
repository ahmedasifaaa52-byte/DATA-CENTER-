/* Network Security (main.c isay include karta hai).
   Hamle (attacks) farzi hain, asli network scan nahi hota. */

#include <stdlib.h>

#define PORT_COUNT 6
#define EVENT_COUNT 8

struct Port {
    int number;
    char service[10];
    int open;    /* 1 = khula, 0 = band */
    int risky;   /* 1 = ye port khula ho to khatra */
};

struct Port netPorts[PORT_COUNT] = {
    {22, "SSH", 1, 0}, {80, "HTTP", 1, 0}, {443, "HTTPS", 1, 0},
    {3389, "RDP", 1, 1}, {23, "Telnet", 0, 1}, {3306, "MySQL", 0, 1}
};

struct Event {
    char time[10];
    char ip[20];
    int type;      /* 1 se 4 */
    int port;
    int blocked;   /* 1 = rok diya */
};

struct Event events[EVENT_COUNT];   /* events[0] sab se naya */
int eventCount = 0, blockedTotal = 0, passedTotal = 0;

char *attackName(int type)
{
    switch (type) {
    case 1:  return "Port Scan";
    case 2:  return "Wrong Password";
    case 3:  return "Traffic Flood (DDoS)";
    default: return "Malware";
    }
}

/* Koi bhi firewall (type 3) online hai? */
int firewallOn()
{
    int i;

    for (i = 0; i < deviceCount; i++) {
        if (devices[i].type == 3 && devices[i].online == 1)
            return 1;
    }

    return 0;
}

/* Naya farzi hamla: firewall band ho to guzar jata hai,
   aur khule risky port par password wala hamla bhi guzar jata hai */
void addEvent()
{
    struct Event e;
    time_t now = time(NULL);
    int i, p = rand() % PORT_COUNT;

    strftime(e.time, sizeof(e.time), "%H:%M:%S", localtime(&now));
    sprintf(e.ip, "%d.%d.%d.%d", 20 + rand() % 180, rand() % 256, rand() % 256, 1 + rand() % 254);
    e.type = 1 + rand() % 4;
    e.port = netPorts[p].number;
    e.blocked = firewallOn() && !(e.type == 2 && netPorts[p].open && netPorts[p].risky);

    if (e.blocked)
        blockedTotal++;
    else
        passedTotal++;

    for (i = EVENT_COUNT - 1; i > 0; i--)
        events[i] = events[i - 1];
    events[0] = e;

    if (eventCount < EVENT_COUNT)
        eventCount++;
}

/* 100 mein se: har khule risky port par 15, firewall band par 40 katte hain */
int securityScore()
{
    int i, score = 100;

    for (i = 0; i < PORT_COUNT; i++) {
        if (netPorts[i].open && netPorts[i].risky)
            score = score - 15;
    }

    if (!firewallOn())
        score = score - 40;

    return score < 0 ? 0 : score;
}

/* security.txt mein har port ka 1 (khula) ya 0 (band) */
void loadSecurity()
{
    int i, open;
    FILE *file = fopen("security.txt", "r");

    if (file != NULL) {
        for (i = 0; i < PORT_COUNT && fscanf(file, "%d", &open) == 1; i++)
            netPorts[i].open = (open != 0);
        fclose(file);
    }

    for (i = 0; i < 4; i++)   /* shuru mein chand events */
        addEvent();
}

/* Website ke liye securitydata.js banana */
void writeSecurityData()
{
    int i;
    FILE *file = fopen("../frontend/js/securitydata.js", "w");

    if (file == NULL) {
        printf("securitydata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var security = {score: %d, firewall: %d, blocked: %d, passed: %d,\n  ports: [\n",
            securityScore(), firewallOn(), blockedTotal, passedTotal);

    for (i = 0; i < PORT_COUNT; i++)
        fprintf(file, "    {number: %d, service: \"%s\", open: %d, risky: %d},\n",
                netPorts[i].number, netPorts[i].service, netPorts[i].open, netPorts[i].risky);

    fprintf(file, "  ],\n  events: [\n");

    for (i = 0; i < eventCount; i++)
        fprintf(file, "    {time: \"%s\", ip: \"%s\", type: \"%s\", port: %d, blocked: %d},\n",
                events[i].time, events[i].ip, attackName(events[i].type), events[i].port, events[i].blocked);

    fprintf(file, "  ]};\n");
    fclose(file);
}

void showSecurity()
{
    int i;

    printf("Security Score: %d / 100\n", securityScore());
    printf("Firewall: %s\n", firewallOn() ? "ON" : "OFF");

    for (i = 0; i < PORT_COUNT; i++)
        printf("Port %d (%s): %s\n", netPorts[i].number, netPorts[i].service,
               netPorts[i].open ? "Open" : "Closed");
}

/* Port ko khulna ya band karna */
void changePort()
{
    int i, number, found = -1;
    FILE *file;

    showSecurity();
    printf("Port number: ");
    number = readNumber();

    for (i = 0; i < PORT_COUNT; i++) {
        if (netPorts[i].number == number)
            found = i;
    }

    if (found == -1) {
        printf("Ye port list mein nahi.\n");
        return;
    }

    netPorts[found].open = !netPorts[found].open;
    file = fopen("security.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    for (i = 0; i < PORT_COUNT; i++)
        fprintf(file, "%d ", netPorts[i].open);

    fclose(file);
    printf("Port %d ab %s hai.\n", number, netPorts[found].open ? "Open" : "Closed");
}
