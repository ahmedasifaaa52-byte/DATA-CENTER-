/* Maintenance ka code (main.c isay include karta hai) */

struct Task {
    int id;
    char device[20];
    int day, month, year;
    char tech[20];
    int status;      /* 1 = Scheduled, 2 = In Progress, 3 = Done */
    char work[60];
};

struct Task tasks[100];
int taskCount = 0;

/* Date ko aik number banao taake compare ho sake: 2026-12-31 -> 20261231 */
int dateNumber(int day, int month, int year)
{
    return year * 10000 + month * 100 + day;
}

int todayNumber()
{
    time_t now = time(NULL);
    struct tm *t = localtime(&now);

    return dateNumber(t->tm_mday, t->tm_mon + 1, t->tm_year + 1900);
}

int isOverdue(int i)
{
    return tasks[i].status != 3 &&
           dateNumber(tasks[i].day, tasks[i].month, tasks[i].year) < todayNumber();
}

char *taskStatus(int i)
{
    if (tasks[i].status == 3)
        return "Done";
    else if (isOverdue(i))
        return "Overdue";
    else if (tasks[i].status == 2)
        return "In Progress";
    else
        return "Scheduled";
}

/* Maintenance Mode: jis par kaam ho raha hai */
int underMaintenance(char name[])
{
    int i;

    for (i = 0; i < taskCount; i++) {
        if (tasks[i].status == 2 && strcmp(tasks[i].device, name) == 0)
            return 1;
    }

    return 0;
}

void loadTasks()
{
    struct Task t;
    FILE *file = fopen("maintenance.txt", "r");

    if (file == NULL)
        return;

    while (taskCount < 100 && fscanf(file, "%d %19s %d %d %d %19s %d %59[^\n]",
           &t.id, t.device, &t.day, &t.month, &t.year, t.tech, &t.status, t.work) == 8) {
        tasks[taskCount] = t;
        taskCount++;
    }

    fclose(file);
}

/* Website ke liye maintenancedata.js banana */
void writeTaskData()
{
    int i;
    FILE *file = fopen("../frontend/js/maintenancedata.js", "w");

    if (file == NULL) {
        printf("maintenancedata.js nahi bani!\n");
        return;
    }

    fprintf(file, "var tasks = [\n");

    for (i = 0; i < taskCount; i++) {
        fprintf(file, "  {id: %d, device: \"%s\", work: \"%s\", date: \"%02d-%02d-%d\", ",
                tasks[i].id, tasks[i].device, tasks[i].work,
                tasks[i].day, tasks[i].month, tasks[i].year);
        fprintf(file, "tech: \"%s\", status: \"%s\", mode: %d},\n",
                tasks[i].tech, taskStatus(i), tasks[i].status == 2);
    }

    fprintf(file, "];\n");
    fclose(file);
}

void saveTasks()
{
    int i;
    FILE *file = fopen("maintenance.txt", "w");

    if (file == NULL) {
        printf("File save nahi hui!\n");
        return;
    }

    for (i = 0; i < taskCount; i++)
        fprintf(file, "%d %s %d %d %d %s %d %s\n", tasks[i].id, tasks[i].device,
                tasks[i].day, tasks[i].month, tasks[i].year,
                tasks[i].tech, tasks[i].status, tasks[i].work);

    fclose(file);
}

/* Quote aur backslash website ki file kharab karte hain */
void safeText(char text[])
{
    int i;

    for (i = 0; text[i] != '\0'; i++) {
        if (text[i] == '"' || text[i] == '\\')
            text[i] = '\'';
    }
}

void addTask()
{
    struct Task t;
    int i;

    if (taskCount == 100) {
        printf("List full hai.\n");
        return;
    }

    printf("Device ka naam (bina space): ");
    scanf("%19s", t.device);
    printf("Kya kaam hai: ");
    scanf(" %59[^\n]", t.work);
    printf("Date (din mahina saal, jaise 5 1 2027): ");
    t.day = readNumber();
    t.month = readNumber();
    t.year = readNumber();

    if (t.day < 1 || t.day > 31 || t.month < 1 || t.month > 12 || t.year < 2000 || t.year > 2100) {
        printf("Ghalat date, task add nahi hua.\n");
        return;
    }

    printf("Technician (aik lafz): ");
    scanf("%19s", t.tech);

    safeText(t.device);
    safeText(t.work);
    safeText(t.tech);
    t.status = 1;
    t.id = 1;

    for (i = 0; i < taskCount; i++) {
        if (tasks[i].id >= t.id)
            t.id = tasks[i].id + 1;
    }

    tasks[taskCount] = t;
    taskCount++;
    saveTasks();
    printf("Task %d add ho gaya.\n", t.id);
}

void changeTask()
{
    int i, id, status;

    for (i = 0; i < taskCount; i++)
        printf("%d. %s  %s  %02d-%02d-%d  %s\n", tasks[i].id, tasks[i].device,
               tasks[i].work, tasks[i].day, tasks[i].month, tasks[i].year, taskStatus(i));

    printf("Task number: ");
    id = readNumber();

    for (i = 0; i < taskCount; i++) {
        if (tasks[i].id == id) {
            printf("Naya status (1=Scheduled 2=In Progress 3=Done): ");
            status = readNumber();

            if (status < 1 || status > 3) {
                printf("Ghalat status.\n");
                return;
            }

            tasks[i].status = status;
            saveTasks();
            printf("Status badal gaya.\n");
            return;
        }
    }

    printf("Task nahi mila.\n");
}
