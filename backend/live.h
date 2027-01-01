/* Live Mode: har 1 second mein nayi readings, dataset.csv se */

#include <conio.h>     /* _kbhit: koi key dabi? */
#include <windows.h>   /* Sleep */

int targetCpu[50], targetMemory[50];   /* har server kis taraf ja raha hai */

/* value ko target ki taraf aik qadam, taake graph smooth rahe */
int moveTowards(int value, int target)
{
    int step = (target - value) / 4;

    if (step == 0 && target > value)
        step = 1;
    if (step == 0 && target < value)
        step = -1;

    return value + step;
}

/* Servers, cooling, storage aur network ki readings badlo */
void changeReadings()
{
    static int tick = 0;
    static struct Row room = {0, 0, 16, 22, 0.86, 1.47, ""};
    struct Row r;
    int i, target;

    /* har 8 second mein data center ki nayi halat */
    if (tick % 8 == 0 && readRow(&r))
        room = r;

    envPue = envPue + (room.pue - envPue) / 4;
    envCooling = envCooling + (room.cooling - envCooling) / 4;
    envInlet = envInlet + (room.inlet - envInlet) / 4;
    netTarget = room.network;

    for (i = 0; i < count; i++) {
        if (servers[i].online == 0)
            continue;

        /* har server ko 8 second baad dataset ki nayi row milti hai */
        if ((tick + i) % 8 == 0) {
            if (readRow(&r)) {
                targetCpu[i] = r.cpu;
                targetMemory[i] = r.memory;
            } else {
                targetCpu[i] = rand() % 100;
                targetMemory[i] = rand() % 100;
            }

            if (rand() % 20 == 0)        /* kabhi kabhi achanak load */
                targetCpu[i] = 98;
        }

        servers[i].cpu = jitter(moveTowards(servers[i].cpu, targetCpu[i]), 2, 1, 100);
        servers[i].memory = jitter(moveTowards(servers[i].memory, targetMemory[i]), 1, 5, 100);

        /* temperature dheere dheere CPU ke peeche chalta hai */
        target = 25 + servers[i].cpu / 5;

        if (servers[i].temperature < target)
            servers[i].temperature++;
        else if (servers[i].temperature > target)
            servers[i].temperature--;
    }

    for (i = 0; i < volumeCount; i++) {
        if (rand() % 5 == 0)
            volumes[i].used = jitter(volumes[i].used, 1, 0, volumes[i].total);
    }

    /* kabhi koi access switch band ya chalu */
    if (deviceCount > 0 && rand() % 20 == 0) {
        i = rand() % deviceCount;

        if (devices[i].type == 5)
            devices[i].online = !devices[i].online;
    }

    if (rand() % 4 == 0)     /* kabhi kabhi naya hamla */
        addEvent();

    tick++;
}

/* Sari website files dobara likhna */
void updateWebsite()
{
    writeWebData();
    writeDeviceData();
    writeSecurityData();
    writeStorageData();
    writePowerData();
    writeCoolingData();
    writeAlarmData();
    writeReportData();
    addPoint();
    writeSimData();
}

void liveMode()
{
    static struct Server oldServers[50];
    static struct Volume oldVolumes[20];
    static struct Device oldDevices[50];
    int i;

    /* asli data mehfooz */
    for (i = 0; i < count; i++) {
        oldServers[i] = servers[i];
        targetCpu[i] = servers[i].cpu;
        targetMemory[i] = servers[i].memory;
    }
    for (i = 0; i < volumeCount; i++)
        oldVolumes[i] = volumes[i];
    for (i = 0; i < deviceCount; i++)
        oldDevices[i] = devices[i];

    simulating = 1;
    printf("\nLIVE MODE chalu. Website khud update hoti rahegi.\n");
    printf("Menu ke liye koi bhi key dabao.\n");

    while (!_kbhit()) {
        changeReadings();
        updateWebsite();

        printf("Update: CPU avg %d%%  Alarms %d  Power %d W  PUE %.2f  AI Rating %s\n",
               series[G_CPU][GRAPH_POINTS - 1], alarmCount, totalPower(), envPue,
               levelName[predict(envPue, envCooling, envInlet)]);
        fflush(stdout);
        Sleep(1000);
    }

    _getch();

    for (i = 0; i < count; i++)
        servers[i] = oldServers[i];
    for (i = 0; i < volumeCount; i++)
        volumes[i] = oldVolumes[i];
    for (i = 0; i < deviceCount; i++)
        devices[i] = oldDevices[i];

    envPue = 1.47;
    envCooling = 0.86;
    envInlet = 18;
    simulating = 0;
    updateWebsite();
    printf("Live mode band. Asli data wapas.\n");
}
