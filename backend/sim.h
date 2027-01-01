/* Simulation: website ke saare graphs aur baqi numbers yahan bante hain */

#include <stdlib.h>

#define GRAPH_POINTS 30   /* har graph ke 30 points */
#define LONG_POINTS 300   /* Performance graph: 5 minute ki history */

/* Har graph ki aik line (row) */
enum { G_CPU, G_MEMORY, G_STORAGE, G_POWER, G_COOLING, G_TOTAL, G_ONLINE, G_OFFLINE, G_ATTENTION,
       G_INBOUND, G_OUTBOUND, G_PACKETS_IN, G_PACKETS_OUT, GRAPH_COUNT };

char *seriesName[GRAPH_COUNT] = { "cpu", "memory", "storage", "power", "cooling", "total",
    "online", "offline", "attention", "inbound", "outbound", "packetsIn", "packetsOut" };

int series[GRAPH_COUNT][GRAPH_POINTS];
int serverHistory[50][GRAPH_POINTS];
int longHistory[4][LONG_POINTS];   /* cpu, memory, storage, network */
int portUse[5] = {89, 76, 63, 45, 32};
int lastServerCount = -1;
int started = 0;
int netTarget = 16;   /* Live Mode mein dataset se aata hai */

/* value ko had ke andar rakhna */
int limit(int value, int low, int high)
{
    if (value < low)
        return low;
    if (value > high)
        return high;
    return value;
}

/* value se thora upar neeche */
int jitter(int value, int range, int low, int high)
{
    return limit(value + rand() % (2 * range + 1) - range, low, high);
}

/* Purane points aik qadam peeche, naya point aakhir mein.
   Pehli dafa saare points bhar do taake graph khali na ho. */
void push(int line[], int value, int range)
{
    int i;

    for (i = 0; i < GRAPH_POINTS - 1; i++) {
        if (started)
            line[i] = line[i + 1];
        else
            line[i] = jitter(value, range, 0, 100000);
    }

    line[GRAPH_POINTS - 1] = value;
}

/* 5 minute wali history. Pehli dafa peeche ki taraf aahista badalte points */
void pushLong(int line[], int value)
{
    int i;

    if (started) {
        for (i = 0; i < LONG_POINTS - 1; i++)
            line[i] = line[i + 1];
        line[LONG_POINTS - 1] = value;
    } else {
        line[LONG_POINTS - 1] = value;
        for (i = LONG_POINTS - 2; i >= 0; i--)
            line[i] = jitter(line[i + 1], 2, 0, 100);
    }
}

/* Abhi ki halat ka aik naya point har graph mein */
void addPoint()
{
    int i, cpu = 0, memory = 0, on = 0, ok = 0, attention = 0, total = 0, used = 0;
    static int in = 16, out = 12, pin = 90, pout = 80;

    for (i = 0; i < count; i++) {
        if (servers[i].online == 0)
            continue;

        cpu = cpu + servers[i].cpu;
        memory = memory + servers[i].memory;
        on++;

        if (strcmp(getStatus(i), "Online") == 0)
            ok++;
        else
            attention++;
    }

    for (i = 0; i < volumeCount; i++) {
        total = total + volumes[i].total;
        used = used + volumes[i].used;
    }

    if (simulating)
        in = in + (netTarget - in) / 4;   /* dataset ki taraf dheere dheere */

    in = jitter(in, 1, 2, 60);
    out = jitter(in * 3 / 4, 1, 1, 60);
    pin = jitter(pin, 15, 50, 140);
    pout = jitter(pout, 15, 40, 130);

    for (i = 0; i < 5; i++)
        portUse[i] = jitter(portUse[i], 4, 10, 99);

    push(series[G_CPU], on ? cpu / on : 0, 8);
    push(series[G_MEMORY], on ? memory / on : 0, 6);
    push(series[G_STORAGE], total ? used * 100 / total : 0, 3);
    push(series[G_POWER], totalPower(), 250);
    push(series[G_COOLING], coolingLoad(workingChillers()), 5);
    push(series[G_TOTAL], count, 0);
    push(series[G_ONLINE], ok, 1);
    push(series[G_OFFLINE], count - on, 0);
    push(series[G_ATTENTION], attention, 1);
    push(series[G_INBOUND], in, 2);
    push(series[G_OUTBOUND], out, 2);
    push(series[G_PACKETS_IN], pin, 25);
    push(series[G_PACKETS_OUT], pout, 25);

    pushLong(longHistory[0], series[G_CPU][GRAPH_POINTS - 1]);
    pushLong(longHistory[1], series[G_MEMORY][GRAPH_POINTS - 1]);
    pushLong(longHistory[2], series[G_STORAGE][GRAPH_POINTS - 1]);
    pushLong(longHistory[3], series[G_INBOUND][GRAPH_POINTS - 1]);

    /* server add ya delete ho to un ki history dobara banao */
    if (count != lastServerCount) {
        int keep = started;
        started = 0;
        for (i = 0; i < count; i++)
            push(serverHistory[i], servers[i].online ? servers[i].cpu : 0, servers[i].online ? 10 : 0);
        started = keep;
        for (i = 0; i < count; i++)
            for (cpu = 0; cpu < GRAPH_POINTS; cpu++)
                serverHistory[i][cpu] = limit(serverHistory[i][cpu], 0, 100);

        lastServerCount = count;
    } else {
        for (i = 0; i < count; i++)
            push(serverHistory[i], servers[i].online ? servers[i].cpu : 0, 0);
    }

    started = 1;
}

void writeList(FILE *file, int line[])
{
    int i;

    fprintf(file, "[");
    for (i = 0; i < GRAPH_POINTS; i++)
        fprintf(file, "%d,", line[i]);
    fprintf(file, "]");
}

void writeSimData()
{
    int i, j;
    FILE *file = fopen("../frontend/js/livedata.js", "w");

    if (file == NULL)
        return;

    fprintf(file, "var sim = {\n");

    for (i = 0; i < GRAPH_COUNT; i++) {
        fprintf(file, "  %s: ", seriesName[i]);
        writeList(file, series[i]);
        fprintf(file, ",\n");
    }

    fprintf(file, "  history: [\n");
    for (i = 0; i < 4; i++) {
        fprintf(file, "    [");
        for (j = 0; j < LONG_POINTS; j++)
            fprintf(file, "%d,", longHistory[i][j]);
        fprintf(file, "],\n");
    }
    fprintf(file, "  ],\n");

    fprintf(file, "  ports: [%d, %d, %d, %d, %d],\n", portUse[0], portUse[1], portUse[2], portUse[3], portUse[4]);
    fprintf(file, "  uptime: %.2f,\n  servers: [\n", 99.90 + (rand() % 10) / 100.0);

    for (i = 0; i < count; i++) {
        /* disk aur uptime bhi simulated hain */
        fprintf(file, "    {storage: %d, uptime: %d, history: ",
                servers[i].online ? 20 + (i * 17 + servers[i].memory / 4) % 70 : 0,
                servers[i].online ? 10 + (i * 37) % 200 : 0);
        writeList(file, serverHistory[i]);
        fprintf(file, "},\n");
    }

    fprintf(file, "  ]};\n");
    fclose(file);
}
