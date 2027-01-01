/* Report ka code (main.c isay include karta hai) */

/* Kitne alarms Critical ya Warning hain */
int countLevel(char level[])
{
    int i, n = 0;

    for (i = 0; i < alarmCount; i++) {
        if (strcmp(alarmLevel(alarms[i].type), level) == 0)
            n++;
    }

    return n;
}

/* 100 mein se: Critical par 10, Warning par 5 number katte hain */
int healthScore()
{
    int score = 100 - countLevel("Critical") * 10 - countLevel("Warning") * 5;

    if (score < 0)
        score = 0;

    return score;
}

/* Sab se zaroori 3 alarms: pehle Critical, phir Warning */
int topAlarms(int top[])
{
    int i, n = 0;

    for (i = 0; i < alarmCount && n < 3; i++) {
        if (strcmp(alarmLevel(alarms[i].type), "Critical") == 0)
            top[n++] = i;
    }

    for (i = 0; i < alarmCount && n < 3; i++) {
        if (strcmp(alarmLevel(alarms[i].type), "Warning") == 0)
            top[n++] = i;
    }

    return n;
}

/* Report ke numbers: naam aur value */
int reportRows(char names[][30], int values[])
{
    int i, online = 0, devicesOn = 0, total = 0, used = 0, n = 0;

    for (i = 0; i < count; i++)
        online = online + servers[i].online;

    for (i = 0; i < deviceCount; i++)
        devicesOn = devicesOn + devices[i].online;

    for (i = 0; i < volumeCount; i++) {
        total = total + volumes[i].total;
        used = used + volumes[i].used;
    }


    strcpy(names[n], "Total Servers");        values[n++] = count;
    strcpy(names[n], "Servers Chalu (ON)");   values[n++] = online;
    strcpy(names[n], "Network Devices");      values[n++] = deviceCount;
    strcpy(names[n], "Devices Online");       values[n++] = devicesOn;
    strcpy(names[n], "Storage Total (TB)");   values[n++] = total;
    strcpy(names[n], "Storage Used (TB)");    values[n++] = used;
    strcpy(names[n], "Total Power (W)");      values[n++] = totalPower();
    strcpy(names[n], "Cooling Load (%)");     values[n++] = coolingLoad(workingChillers());
    strcpy(names[n], "Critical Alarms");      values[n++] = countLevel("Critical");
    strcpy(names[n], "Warning Alarms");       values[n++] = countLevel("Warning");

    return n;
}

/* Website ke liye reportdata.js banana */
void writeReportData()
{
    char names[20][30];
    int values[20], top[3], i, n;
    FILE *file = fopen("../frontend/js/reportdata.js", "w");

    if (file == NULL) {
        printf("reportdata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var report = {score: %d,\n  rows: [\n", healthScore());
    n = reportRows(names, values);

    for (i = 0; i < n; i++)
        fprintf(file, "    [\"%s\", %d],\n", names[i], values[i]);

    fprintf(file, "  ],\n  advice: [\n");
    n = topAlarms(top);

    for (i = 0; i < n; i++)
        fprintf(file, "    [\"%s\", \"%s\", \"%s\"],\n", alarms[top[i]].name,
                alarmMessage(alarms[top[i]].type), alarmAdvice(alarms[top[i]].type));

    fprintf(file, "  ]};\n");
    fclose(file);
}

/* report.txt banana aur screen par dikhana */
void makeReport()
{
    char names[20][30];
    int values[20], top[3], i, n;
    time_t now = time(NULL);
    FILE *file = fopen("report.txt", "w");

    makeAlarms();

    if (file == NULL) {
        printf("Report save nahi hui!\n");
        return;
    }

    fprintf(file, "===== CloudGuard Data Center Report =====\n");
    fprintf(file, "Date: %s\n", ctime(&now));
    fprintf(file, "Health Score: %d / 100\n\n", healthScore());
    n = reportRows(names, values);

    for (i = 0; i < n; i++)
        fprintf(file, "%-22s : %d\n", names[i], values[i]);

    fprintf(file, "\nSab se pehle ye theek karo:\n");
    n = topAlarms(top);

    for (i = 0; i < n; i++)
        fprintf(file, "%d. %s - %s: %s\n", i + 1, alarms[top[i]].name,
                alarmMessage(alarms[top[i]].type), alarmAdvice(alarms[top[i]].type));

    fclose(file);
    printf("report.txt ban gayi. Health Score: %d / 100\n", healthScore());
}
