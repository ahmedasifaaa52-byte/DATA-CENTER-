/* Alarms ka code (main.c isay include karta hai) */

struct Alarm {
    char name[20];  /* server ya device */
    int type;       /* 1 se 11 */
    int value;      /* CPU, temperature ya storage % */
    int acked;      /* 1 = dekh liya */
};

struct Alarm alarms[100];
int alarmCount = 0;
int simulating = 0;   /* 1 = Live Mode chal raha hai */

char *alarmLevel(int type)
{
    if (type == 4 || type == 7 || type == 8 || type == 11)
        return "Warning";
    else
        return "Critical";
}

char *alarmMessage(int type)
{
    switch (type) {
    case 1:  return "Server Offline";
    case 2:  return "High CPU";
    case 3:  return "High Temperature";
    case 4:  return "Usage High";
    case 6:  return "Storage Full";
    case 7:  return "Storage High";
    case 8:  return "Power Usage High";
    case 9:  return "Chiller Offline";
    case 10: return "Cooling Overload";
    case 11: return "Maintenance Overdue";
    default: return "Device Offline";
    }
}

/* Smart Mashwara (rule-based) */
char *alarmAdvice(int type)
{
    switch (type) {
    case 1:  return "Power aur network cable check karo";
    case 2:  return "Load kam karo ya doosre server par bhejo";
    case 3:  return "Cooling aur fan check karo";
    case 4:  return "Is server par nazar rakho";
    case 6:  return "Faltu data delete karo ya disk barhao";
    case 7:  return "Backup lo aur jagah khali karo";
    case 8:  return "Faltu servers band karo ya load kam karo";
    case 9:  return "Chiller ki power aur compressor check karo";
    case 10: return "Cooling page par shutdown plan dekho";
    case 11: return "Technician se kaam mukammal karwao";
    default: return "Switch aur port check karo";
    }
}

void addAlarm(char name[], int type, int value)
{
    /* Maintenance Mode: kaam ke dauran alarm band */
    if (type != 11 && underMaintenance(name))
        return;

    if (alarmCount < 100) {
        strcpy(alarms[alarmCount].name, name);
        alarms[alarmCount].type = type;
        alarms[alarmCount].value = value;
        alarms[alarmCount].acked = 0;
        alarmCount++;
    }
}

/* Jo alarm pehle dekh liye the, unhe mark karo */
void loadAcked()
{
    char name[20];
    int type, i;
    FILE *file = fopen("acked.txt", "r");

    if (file == NULL)
        return;

    while (fscanf(file, "%19s %d", name, &type) == 2) {
        for (i = 0; i < alarmCount; i++) {
            if (strcmp(alarms[i].name, name) == 0 && alarms[i].type == type)
                alarms[i].acked = 1;
        }
    }

    fclose(file);
}

void saveAcked()
{
    int i;
    FILE *file = fopen("acked.txt", "w");

    if (file == NULL)
        return;

    for (i = 0; i < alarmCount; i++) {
        if (alarms[i].acked == 1)
            fprintf(file, "%s %d\n", alarms[i].name, alarms[i].type);
    }

    fclose(file);
}

/* Servers aur devices check karke alarm banana */
void makeAlarms()
{
    int i;
    alarmCount = 0;

    for (i = 0; i < count; i++) {
        if (servers[i].online == 0)
            addAlarm(servers[i].name, 1, 0);
        else if (servers[i].cpu >= cpuCritical)
            addAlarm(servers[i].name, 2, servers[i].cpu);
        else if (servers[i].temperature >= tempCritical)
            addAlarm(servers[i].name, 3, servers[i].temperature);
        else if (servers[i].cpu >= cpuWarning || servers[i].temperature >= tempWarning)
            addAlarm(servers[i].name, 4, servers[i].cpu);
    }

    for (i = 0; i < deviceCount; i++) {
        if (devices[i].online == 0)
            addAlarm(devices[i].name, 5, 0);
    }

    for (i = 0; i < volumeCount; i++) {
        if (usedPercent(i) >= diskCritical)
            addAlarm(volumes[i].name, 6, usedPercent(i));
        else if (usedPercent(i) >= diskWarning)
            addAlarm(volumes[i].name, 7, usedPercent(i));
    }

    if (totalPower() > powerLimit)
        addAlarm("Data-Center", 8, totalPower());

    for (i = 0; i < 3; i++) {
        char name[20];

        if (chillerOn[i] == 0) {
            sprintf(name, "Chiller-%d", i + 1);
            addAlarm(name, 9, 0);
        }
    }

    if (coolingLoad(workingChillers()) > 100)
        addAlarm("Cooling", 10, coolingLoad(workingChillers()));

    for (i = 0; i < taskCount; i++) {
        if (isOverdue(i))
            addAlarm(tasks[i].device, 11, 0);
    }

    loadAcked();
}

/* Website ke liye alarmdata.js banana */
void writeAlarmData()
{
    int i;
    FILE *file;

    makeAlarms();
    if (simulating == 0)
        saveAcked();   /* jo masle khatam ho gaye unka record hata do */

    file = fopen("../frontend/js/alarmdata.js", "w");

    if (file == NULL) {
        printf("alarmdata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var alarms = [\n");

    for (i = 0; i < alarmCount; i++) {
        fprintf(file, "  {name: \"%s\", level: \"%s\", message: \"%s\", ",
                alarms[i].name, alarmLevel(alarms[i].type),
                alarmMessage(alarms[i].type));
        fprintf(file, "value: %d, advice: \"%s\", acked: %d},\n",
                alarms[i].value, alarmAdvice(alarms[i].type), alarms[i].acked);
    }

    fprintf(file, "];\n");
    fclose(file);
}

void showAlarms()
{
    int i;

    makeAlarms();

    if (alarmCount == 0)
        printf("Koi alarm nahi. Sab theek hai.\n");

    for (i = 0; i < alarmCount; i++) {
        printf("%d. [%s] %s - %s", i + 1, alarmLevel(alarms[i].type),
               alarms[i].name, alarmMessage(alarms[i].type));

        if (alarms[i].acked == 1)
            printf(" (Seen)");

        printf("\n   Mashwara: %s\n", alarmAdvice(alarms[i].type));
    }
}

void acknowledgeAlarm()
{
    int number;

    showAlarms();

    if (alarmCount == 0)
        return;

    printf("Alarm number: ");
    number = readNumber();

    if (number < 1 || number > alarmCount) {
        printf("Ghalat number.\n");
        return;
    }

    alarms[number - 1].acked = 1;
    saveAcked();
    printf("Alarm mark ho gaya.\n");
}
