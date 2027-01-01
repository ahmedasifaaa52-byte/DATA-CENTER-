/* Storage ka code (main.c isay include karta hai) */

struct Volume {
    char name[20];
    int total;   /* TB */
    int used;    /* TB */
};

struct Volume volumes[20];
int volumeCount = 0;

/* Kitna percent bhara hua hai */
int usedPercent(int i)
{
    return volumes[i].used * 100 / volumes[i].total;
}

char *volumeStatus(int i)
{
    if (usedPercent(i) >= diskCritical)
        return "Critical";
    else if (usedPercent(i) >= diskWarning)
        return "Warning";
    else
        return "Healthy";
}

void loadVolumes()
{
    FILE *file = fopen("storage.txt", "r");

    if (file == NULL)
        return;

    while (volumeCount < 20 && fscanf(file, "%19s %d %d",
           volumes[volumeCount].name, &volumes[volumeCount].total,
           &volumes[volumeCount].used) == 3) {
        if (volumes[volumeCount].total > 0)
            volumeCount++;
    }

    fclose(file);
}

/* Website ke liye storagedata.js banana */
void writeStorageData()
{
    int i;
    FILE *file = fopen("../frontend/js/storagedata.js", "w");

    if (file == NULL) {
        printf("storagedata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var volumes = [\n");

    for (i = 0; i < volumeCount; i++) {
        fprintf(file, "  {name: \"%s\", total: %d, used: %d, percent: %d, status: \"%s\"},\n",
                volumes[i].name, volumes[i].total, volumes[i].used,
                usedPercent(i), volumeStatus(i));
    }

    fprintf(file, "];\n");
    fclose(file);
}

void saveVolumes()
{
    int i;
    FILE *file = fopen("storage.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    for (i = 0; i < volumeCount; i++)
        fprintf(file, "%s %d %d\n", volumes[i].name, volumes[i].total, volumes[i].used);

    fclose(file);
    writeStorageData();
}

void showVolumes()
{
    int i, total = 0, used = 0;

    for (i = 0; i < volumeCount; i++) {
        printf("%s  %d TB / %d TB  (%d%%)  %s\n", volumes[i].name,
               volumes[i].used, volumes[i].total, usedPercent(i), volumeStatus(i));
        total = total + volumes[i].total;
        used = used + volumes[i].used;
    }

    printf("Total: %d TB  Used: %d TB  Free: %d TB\n", total, used, total - used);
}

int findVolume(char name[])
{
    int i;

    for (i = 0; i < volumeCount; i++) {
        if (strcmp(volumes[i].name, name) == 0)
            return i;
    }

    return -1;
}

void addVolume()
{
    struct Volume v;

    if (volumeCount == 20) {
        printf("List full hai.\n");
        return;
    }

    printf("Naam (bina space): ");
    scanf("%19s", v.name);

    if (findVolume(v.name) != -1) {
        printf("Ye naam pehle se hai.\n");
        return;
    }

    printf("Total TB: ");
    v.total = readNumber();
    printf("Used TB: ");
    v.used = readNumber();

    if (v.total <= 0 || v.total > 100000 || v.used < 0 || v.used > v.total) {
        printf("Ghalat value, volume add nahi hua.\n");
        return;
    }

    volumes[volumeCount] = v;
    volumeCount++;
    saveVolumes();
    printf("Volume add ho gaya.\n");
}

void changeUsed()
{
    char name[20];
    int i, used;

    printf("Volume ka naam: ");
    scanf("%19s", name);
    i = findVolume(name);

    if (i == -1) {
        printf("Volume nahi mila.\n");
        return;
    }

    printf("Naya used TB (0-%d): ", volumes[i].total);
    used = readNumber();

    if (used < 0 || used > volumes[i].total) {
        printf("Ghalat value.\n");
        return;
    }

    volumes[i].used = used;
    saveVolumes();
    printf("%s ab %d%% bhara hai.\n", volumes[i].name, usedPercent(i));
}
