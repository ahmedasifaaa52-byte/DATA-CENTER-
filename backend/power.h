/* Power & Energy ka code (main.c isay include karta hai).
   Ye values andaze hain, asli meter reading nahi. */

int powerLimit = 4000;   /* Watt */
int unitRate = 60;       /* Rupay per unit (kWh) */

/* Aik server ki bijli: 200 W + har 1% CPU par 3 W */
int serverPower(int i)
{
    if (servers[i].online == 0)
        return 0;

    return 200 + servers[i].cpu * 3;
}

/* Sare servers ki bijli (IT Load) */
int itPower()
{
    int i, sum = 0;

    for (i = 0; i < count; i++)
        sum = sum + serverPower(i);

    return sum;
}

/* Total = IT load x PUE (PUE dataset se aata hai) */
int totalPower()
{
    return itPower() * envPue;
}

void loadPower()
{
    int limit, rate;
    FILE *file = fopen("power.txt", "r");

    if (file == NULL)
        return;

    if (fscanf(file, "%d %d", &limit, &rate) == 2) {
        powerLimit = limit;
        unitRate = rate;
    }

    fclose(file);
}

/* Website ke liye powerdata.js banana */
void writePowerData()
{
    int i;
    int total = totalPower();
    int cooling = (total - itPower()) * 2 / 3;
    float energy = total * 24 / 1000.0;   /* kWh per din */
    FILE *file = fopen("../frontend/js/powerdata.js", "w");

    if (file == NULL) {
        printf("powerdata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var power = {total: %d, it: %d, cooling: %d, others: %d, ",
            total, itPower(), cooling, total - itPower() - cooling);
    fprintf(file, "energy: %.1f, bill: %.0f, co2: %.1f, limit: %d, rate: %d,\n",
            energy, energy * unitRate, energy * 0.5, powerLimit, unitRate);
    fprintf(file, "  pue: %.2f, rating: \"%s\", accuracy: %d,\n",
            envPue, levelName[predict(envPue, envCooling, envInlet)], accuracy);
    fprintf(file, "  servers: [\n");

    for (i = 0; i < count; i++)
        fprintf(file, "    {name: \"%s\", watts: %d},\n", servers[i].name, serverPower(i));

    fprintf(file, "  ]};\n");
    fclose(file);
}

void showPower()
{
    int i;
    float energy = totalPower() * 24 / 1000.0;

    for (i = 0; i < count; i++)
        printf("%s  %d W\n", servers[i].name, serverPower(i));

    printf("\nIT Load     : %d W\n", itPower());
    printf("Total Power : %d W  (Limit %d W)\n", totalPower(), powerLimit);
    printf("Energy/din  : %.1f kWh\n", energy);
    printf("Bill/din    : Rs %.0f\n", energy * unitRate);
    printf("CO2/din     : %.1f kg\n", energy * 0.5);
}

void changePowerSettings()
{
    int limit, rate;
    FILE *file;

    printf("Nayi power limit (Watt): ");
    limit = readNumber();
    printf("Bijli ka rate (Rs per unit): ");
    rate = readNumber();

    if (limit <= 0 || limit > 1000000 || rate <= 0 || rate > 1000) {
        printf("Ghalat value.\n");
        return;
    }

    powerLimit = limit;
    unitRate = rate;
    file = fopen("power.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    fprintf(file, "%d %d\n", powerLimit, unitRate);
    fclose(file);
    printf("Settings save ho gayin.\n");
}
