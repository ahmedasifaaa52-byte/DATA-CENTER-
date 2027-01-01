/* Green AI dataset (dataset.csv) ka code.
   Note: ye synthetic (banaya hua) dataset hai, asli data center ka nahi.

   Do kaam:
   1. Live Mode mein readings isi dataset ki rows se aati hain
   2. "AI Rating": dataset se seekh kar batata hai ke data center
      ki efficiency High, Medium ya Low hai */

/* Dataset ki aik row (sirf kaam ke columns) */
struct Row {
    float cpu, memory, network, inlet, cooling, pue;
    char level[10];
};

FILE *dataFile = NULL;

/* Abhi ki halat (Live Mode mein badalti hai) */
float envPue = 1.47, envCooling = 0.86, envInlet = 18;

char *levelName[3] = { "High", "Medium", "Low" };
float avgPue[3], avgCooling[3], avgInlet[3];   /* model ne ye seekha */
int accuracy = 0;                              /* model kitna sahi hai (%) */

/* Agli row parhna. File khatam ho to dobara shuru se */
int readRow(struct Row *r)
{
    char line[512];

    if (dataFile == NULL)
        return 0;

    if (fgets(line, sizeof(line), dataFile) == NULL) {
        rewind(dataFile);
        fgets(line, sizeof(line), dataFile);      /* headings chhoro */

        if (fgets(line, sizeof(line), dataFile) == NULL)
            return 0;
    }

    /* %* ka matlab: ye column parho magar rakho nahi */
    return sscanf(line, "%*[^,],%*[^,],%*[^,],%*[^,],%*f,%f,%f,%f,%f,%f,%*f,%*f,%*f,%f,%9s",
                  &r->cpu, &r->memory, &r->network, &r->inlet,
                  &r->cooling, &r->pue, r->level) == 7;
}

/* Jis level ke average sab se qareeb hon, wohi jawab (0, 1 ya 2) */
int predict(float pue, float cooling, float inlet)
{
    int i, best = 0;
    float a, b, c, distance, smallest = 1000000;

    for (i = 0; i < 3; i++) {
        a = (pue - avgPue[i]) / 0.1;
        b = (cooling - avgCooling[i]) / 0.1;
        c = (inlet - avgInlet[i]) / 4;
        distance = a * a + b * b + c * c;

        if (distance < smallest) {
            smallest = distance;
            best = i;
        }
    }

    return best;
}

/* Training: har level ka average. Phir check ke kitne jawab sahi aaye */
void trainModel()
{
    struct Row r;
    char line[512];
    int i, n[3] = {0}, total = 0, correct = 0;

    dataFile = fopen("dataset.csv", "r");

    if (dataFile == NULL) {
        printf("dataset.csv nahi mili. Data random banega.\n");
        return;
    }

    fgets(line, sizeof(line), dataFile);          /* headings chhoro */

    while (fgets(line, sizeof(line), dataFile) != NULL) {
        if (sscanf(line, "%*[^,],%*[^,],%*[^,],%*[^,],%*f,%f,%f,%f,%f,%f,%*f,%*f,%*f,%f,%9s",
                   &r.cpu, &r.memory, &r.network, &r.inlet,
                   &r.cooling, &r.pue, r.level) != 7)
            continue;

        for (i = 0; i < 3; i++) {
            if (strcmp(r.level, levelName[i]) == 0) {
                avgPue[i] += r.pue;
                avgCooling[i] += r.cooling;
                avgInlet[i] += r.inlet;
                n[i]++;
            }
        }
    }

    for (i = 0; i < 3; i++) {
        if (n[i] > 0) {
            avgPue[i] /= n[i];
            avgCooling[i] /= n[i];
            avgInlet[i] /= n[i];
        }
    }

    rewind(dataFile);
    fgets(line, sizeof(line), dataFile);

    while (total < n[0] + n[1] + n[2] && readRow(&r)) {
        if (strcmp(levelName[predict(r.pue, r.cooling, r.inlet)], r.level) == 0)
            correct++;
        total++;
    }

    if (total > 0)
        accuracy = correct * 100 / total;

    rewind(dataFile);
    fgets(line, sizeof(line), dataFile);
}
