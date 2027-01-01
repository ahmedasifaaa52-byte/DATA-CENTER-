/* Network devices ka code (main.c isay include karta hai) */

struct Device {
    char name[20];
    char ip[20];
    int type;     /* 1 se 5 */
    int uptime;   /* din */
    int online;   /* 1 = online, 0 = offline */
};

struct Device devices[50];
int deviceCount = 0;

/* Type number ka naam */
char *typeName(int type)
{
    switch (type) {
    case 1:  return "Core Switch";
    case 2:  return "Distribution";
    case 3:  return "Firewall";
    case 4:  return "Access Point";
    default: return "Access Switch";
    }
}

void loadDevices()
{
    FILE *file = fopen("devices.txt", "r");

    if (file == NULL)
        return;

    while (deviceCount < 50 && fscanf(file, "%19s %19s %d %d %d",
           devices[deviceCount].name, devices[deviceCount].ip,
           &devices[deviceCount].type, &devices[deviceCount].uptime,
           &devices[deviceCount].online) == 5) {
        deviceCount++;
    }

    fclose(file);
}

/* Website ke liye netdata.js banana */
void writeDeviceData()
{
    int i;
    FILE *file = fopen("../frontend/js/netdata.js", "w");

    if (file == NULL) {
        printf("netdata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var devices = [\n");

    for (i = 0; i < deviceCount; i++) {
        fprintf(file, "  {name: \"%s\", ip: \"%s\", type: \"%s\", uptime: %d, online: %d},\n",
                devices[i].name, devices[i].ip, typeName(devices[i].type),
                devices[i].uptime, devices[i].online);
    }

    fprintf(file, "];\n");
    fclose(file);
}

void saveDevices()
{
    int i;
    FILE *file = fopen("devices.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    for (i = 0; i < deviceCount; i++) {
        fprintf(file, "%s %s %d %d %d\n",
                devices[i].name, devices[i].ip, devices[i].type,
                devices[i].uptime, devices[i].online);
    }

    fclose(file);
    writeDeviceData();
}

void showDevices()
{
    int i;

    for (i = 0; i < deviceCount; i++) {
        printf("%s  %s  %s  %d din  ", devices[i].name, devices[i].ip,
               typeName(devices[i].type), devices[i].uptime);

        if (devices[i].online == 1)
            printf("Online\n");
        else
            printf("Offline\n");
    }
}

int findDevice(char name[])
{
    int i;

    for (i = 0; i < deviceCount; i++) {
        if (strcmp(devices[i].name, name) == 0)
            return i;
    }

    return -1;
}

void addDevice()
{
    struct Device d;

    if (deviceCount == 50) {
        printf("List full hai.\n");
        return;
    }

    printf("Naam (bina space): ");
    scanf("%19s", d.name);

    if (findDevice(d.name) != -1) {
        printf("Ye naam pehle se hai.\n");
        return;
    }

    printf("IP Address: ");
    scanf("%19s", d.ip);
    printf("Type (1=Core 2=Distribution 3=Firewall 4=Access Point 5=Access Switch): ");
    d.type = readNumber();

    if (d.type < 1 || d.type > 5) {
        printf("Ghalat type.\n");
        return;
    }

    d.uptime = 0;
    d.online = 1;
    devices[deviceCount] = d;
    deviceCount++;
    saveDevices();
    printf("Device add ho gayi.\n");
}

/* Device ko on ya off karna */
void changeDevice()
{
    char name[20];
    int i;

    printf("Device ka naam: ");
    scanf("%19s", name);
    i = findDevice(name);

    if (i == -1) {
        printf("Device nahi mili.\n");
        return;
    }

    devices[i].online = !devices[i].online;
    saveDevices();

    if (devices[i].online == 1)
        printf("%s ab Online hai.\n", devices[i].name);
    else
        printf("%s ab Offline hai.\n", devices[i].name);
}
