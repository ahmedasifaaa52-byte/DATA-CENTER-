/* Cooling ka code (main.c isay include karta hai).
   Ye values andaze (simulation) hain, asli sensor reading nahi.

   Usool: servers jitni bijli lete hain, utni hi garmi banti hai.
   Agar chillers utni garmi na nikaal sakein to room garam hota hai. */

#define CHILLER_POWER 2000   /* aik chiller 2000 W garmi nikaalta hai */

int chillerOn[3] = {1, 1, 1};

int workingChillers()
{
    return chillerOn[0] + chillerOn[1] + chillerOn[2];
}

/* Cooling par kitna load hai (percent) */
int coolingLoad(int working)
{
    if (working == 0)
        return 999;

    return totalPower() * 100 / (working * CHILLER_POWER);
}

int outletTemp(int working)
{
    int temp = envInlet + coolingLoad(working) / 10;

    if (temp > 40)
        temp = 40;

    return temp;
}

/* Kitne minute mein room 45C tak pohanch jayega. -1 = khatra nahi */
int minutesToOverheat(int working)
{
    int extra = totalPower() - working * CHILLER_POWER;

    if (extra <= 0)
        return -1;

    int minutes = (45 - outletTemp(working)) * 500 / extra;

    if (minutes < 1)
        minutes = 1;

    return minutes;
}

/* Smart plan: sab se zyada bijli wale servers chuno jab tak garmi qabu mein na aaye.
   chosen[] mein server ke index aate hain, return: kitne servers */
int shutdownPlan(int working, int chosen[])
{
    int used[50] = {0};
    int extra = totalPower() - working * CHILLER_POWER;
    int saved = 0, n = 0, i, best;

    while (saved < extra) {
        best = -1;

        for (i = 0; i < count; i++) {
            if (used[i] == 0 && serverPower(i) > 0 &&
                (best == -1 || serverPower(i) > serverPower(best)))
                best = i;
        }

        if (best == -1)
            break;

        used[best] = 1;
        chosen[n] = best;
        n++;
        saved = saved + serverPower(best) * envPue;
    }

    return n;
}

void loadCooling()
{
    int a, b, c;
    FILE *file = fopen("cooling.txt", "r");

    if (file == NULL)
        return;

    if (fscanf(file, "%d %d %d", &a, &b, &c) == 3) {
        chillerOn[0] = (a != 0);
        chillerOn[1] = (b != 0);
        chillerOn[2] = (c != 0);
    }

    fclose(file);
}

/* Website ke liye coolingdata.js banana */
void writeCoolingData()
{
    int i, w, n, chosen[50];
    int working = workingChillers();
    FILE *file = fopen("../frontend/js/coolingdata.js", "w");

    if (file == NULL) {
        printf("coolingdata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var cooling = {heat: %d, working: %d, load: %d, inlet: %d, outlet: %d,\n",
            totalPower(), working, coolingLoad(working), (int) envInlet, outletTemp(working));
    fprintf(file, "  chillers: [%d, %d, %d],\n  temps: [\n", chillerOn[0], chillerOn[1], chillerOn[2]);

    for (i = 0; i < count; i++)
        fprintf(file, "    {name: \"%s\", temp: %d, online: %d},\n",
                servers[i].name, servers[i].temperature, servers[i].online);

    /* 3, 2, 1, 0 chillers: har halat ka hisaab */
    fprintf(file, "  ],\n  scenarios: [\n");

    for (w = 3; w >= 0; w--) {
        n = shutdownPlan(w, chosen);
        fprintf(file, "    {working: %d, load: %d, outlet: %d, minutes: %d, shutdown: [",
                w, coolingLoad(w), outletTemp(w), minutesToOverheat(w));

        for (i = 0; i < n; i++)
            fprintf(file, "\"%s\",", servers[chosen[i]].name);

        fprintf(file, "]},\n");
    }

    fprintf(file, "  ]};\n");
    fclose(file);
}

void showCooling()
{
    int i, n, chosen[50];
    int working = workingChillers();

    for (i = 0; i < 3; i++)
        printf("Chiller-%d : %s\n", i + 1, chillerOn[i] ? "ON" : "OFF");

    printf("Garmi: %d W  Cooling: %d W\n", totalPower(), working * CHILLER_POWER);

    if (minutesToOverheat(working) == -1) {
        printf("Cooling theek hai.\n");
        return;
    }

    printf("KHATRA! Taqreeban %d minute mein overheat hoga.\n", minutesToOverheat(working));
    printf("Ye servers band karo:\n");
    n = shutdownPlan(working, chosen);

    for (i = 0; i < n; i++)
        printf("  - %s\n", servers[chosen[i]].name);
}

void changeChiller()
{
    int number;
    FILE *file;

    printf("Chiller number (1-3): ");
    number = readNumber();

    if (number < 1 || number > 3) {
        printf("Ghalat number.\n");
        return;
    }

    chillerOn[number - 1] = !chillerOn[number - 1];
    file = fopen("cooling.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    fprintf(file, "%d %d %d\n", chillerOn[0], chillerOn[1], chillerOn[2]);
    fclose(file);
    printf("Chiller-%d ab %s hai.\n", number, chillerOn[number - 1] ? "ON" : "OFF");
}
