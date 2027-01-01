/* Settings: alarm kab aaye (main.c isay include karta hai) */

int readNumber();   /* ye function main.c mein hai */

int cpuWarning = 70,  cpuCritical = 90;    /* percent */
int tempWarning = 40, tempCritical = 45;   /* Celsius */
int diskWarning = 80, diskCritical = 90;   /* percent */

void loadSettings()
{
    int a, b, c, d, e, f;
    FILE *file = fopen("settings.txt", "r");

    if (file == NULL)
        return;

    if (fscanf(file, "%d %d %d %d %d %d", &a, &b, &c, &d, &e, &f) == 6) {
        cpuWarning = a;   cpuCritical = b;
        tempWarning = c;  tempCritical = d;
        diskWarning = e;  diskCritical = f;
    }

    fclose(file);
}

/* Website ke liye settingsdata.js banana */
void writeSettingsData()
{
    FILE *file = fopen("../frontend/js/settingsdata.js", "w");

    if (file == NULL) {
        printf("settingsdata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var settings = {cpuWarning: %d, cpuCritical: %d, ", cpuWarning, cpuCritical);
    fprintf(file, "tempWarning: %d, tempCritical: %d, ", tempWarning, tempCritical);
    fprintf(file, "diskWarning: %d, diskCritical: %d};\n", diskWarning, diskCritical);
    fclose(file);
}

void changeSettings()
{
    int choice, warning, critical;
    FILE *file;

    printf("1. CPU (%d/%d)\n2. Temperature (%d/%d)\n3. Storage (%d/%d)\n",
           cpuWarning, cpuCritical, tempWarning, tempCritical, diskWarning, diskCritical);
    printf("Kya badalna hai: ");
    choice = readNumber();

    if (choice < 1 || choice > 3) {
        printf("Ghalat choice.\n");
        return;
    }

    printf("Warning limit: ");
    warning = readNumber();
    printf("Critical limit: ");
    critical = readNumber();

    if (warning <= 0 || critical > 100 || warning >= critical) {
        printf("Ghalat value. Warning, Critical se kam ho aur 100 se zyada nahi.\n");
        return;
    }

    switch (choice) {
    case 1: cpuWarning = warning;  cpuCritical = critical;  break;
    case 2: tempWarning = warning; tempCritical = critical; break;
    case 3: diskWarning = warning; diskCritical = critical; break;
    }

    file = fopen("settings.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    fprintf(file, "%d %d %d %d %d %d\n", cpuWarning, cpuCritical,
            tempWarning, tempCritical, diskWarning, diskCritical);
    fclose(file);
    printf("Settings save ho gayin.\n");
}
