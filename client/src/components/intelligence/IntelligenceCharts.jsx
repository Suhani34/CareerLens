import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = [
  "#6254d9",
  "#9382ef",
  "#3182ce",
  "#159b8c",
  "#d69b42",
  "#c76db8",
  "#64748b",
];

const EVENT_LABELS = {
  JOB_SEARCH: "Searches",
  CATEGORY_VIEW: "Category views",
  SKILL_VIEW: "Skill views",
  COMPANY_VIEW: "Company views",
  JOB_VIEW: "Job views",
  SAVE_JOB: "Bookmarks",
  UNSAVE_JOB: "Removed bookmarks",
  APPLY_INTENT: "Apply attempts",
  APPLICATION_SUBMITTED: "Applications",
};

function ChartEmpty({ children }) {
  return (
    <div className="intel-chart-empty">
      {children}
    </div>
  );
}

function InterestList({ items, emptyText }) {
  if (!items.length) {
    return <ChartEmpty>{emptyText}</ChartEmpty>;
  }

  return (
    <div className="intel-interest-list">
      {items.slice(0, 6).map((item) => (
        <div
          key={item.name}
          className="intel-interest-item"
        >
          <div>
            <span>{item.name}</span>

            <strong>
              {item.percentage}%
            </strong>
          </div>

          <div className="intel-progress">
            <span
              style={{
                width: `${item.percentage}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function IntelligenceCharts({
  behavior,
}) {
  const categories =
    behavior.categories || [];

  const activity =
    behavior.activity || [];

  const eventTypes =
    behavior.eventTypes || [];

  const locations =
    behavior.locations || [];

  const workModes =
    behavior.workModes || [];

  const skills =
    behavior.skills || [];

  const categoryChart = categories
    .slice(0, 6)
    .map((item) => ({
      name: item.name,
      points: item.points,
    }));

  const activityChart = activity.map((item) => ({
    ...item,

    label: new Date(
      `${item.date}T00:00:00Z`
    ).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  }));

  const eventChart = eventTypes.map((item) => ({
    name:
      EVENT_LABELS[item.eventType] ||
      item.eventType,

    count: item.count,
  }));

  return (
    <div className="intel-chart-grid">
      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Career interest distribution</h2>

          <p>
            Weighted professional category interests
            from your recent activity.
          </p>
        </div>

        {categoryChart.length ? (
          <div className="intel-chart-frame">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <BarChart
                data={categoryChart}
                layout="vertical"
                margin={{
                  top: 5,
                  right: 15,
                  left: 5,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  fontSize={11}
                />

                <YAxis
                  type="category"
                  dataKey="name"
                  width={125}
                  tick={{ fontSize: 10 }}
                />

                <Tooltip
                  formatter={(value) => [
                    value,
                    "Interest points",
                  ]}
                />

                <Bar
                  dataKey="points"
                  fill="#6254d9"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <ChartEmpty>
            Explore career categories to develop
            your interest distribution.
          </ChartEmpty>
        )}
      </section>

      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Career activity</h2>

          <p>
            Recorded interactions during the
            last 14 UTC calendar days.
          </p>
        </div>

        <div className="intel-chart-frame">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <AreaChart
              data={activityChart}
              margin={{
                top: 15,
                right: 15,
                left: 0,
                bottom: 5,
              }}
            >
              <defs>
                <linearGradient
                  id="careerActivityGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#6254d9"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="100%"
                    stopColor="#6254d9"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="label"
                fontSize={10}
                minTickGap={20}
              />

              <YAxis
                allowDecimals={false}
                fontSize={11}
                width={30}
              />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="count"
                name="Interactions"
                stroke="#6254d9"
                strokeWidth={2.5}
                fill="url(#careerActivityGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Interaction breakdown</h2>

          <p>
            The different ways you use CareerLens.
          </p>
        </div>

        {eventChart.length ? (
          <>
            <div className="intel-chart-frame">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={eventChart}
                    dataKey="count"
                    nameKey="name"
                    innerRadius="50%"
                    outerRadius="78%"
                    paddingAngle={2}
                  >
                    {eventChart.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="intel-chart-legend">
              {eventChart.map((item, index) => (
                <div key={item.name}>
                  <span
                    style={{
                      background:
                        COLORS[index % COLORS.length],
                    }}
                  />

                  {item.name}: {item.count}
                </div>
              ))}
            </div>
          </>
        ) : (
          <ChartEmpty>
            No recorded interactions yet.
          </ChartEmpty>
        )}
      </section>

      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Observed location interests</h2>

          <p>
            Locations associated with
            your recorded job exploration.
          </p>
        </div>

        <InterestList
          items={locations}
          emptyText="No observed location interests yet."
        />
      </section>

      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Observed work-mode interests</h2>

          <p>
            Your exploration of remote,
            hybrid and on-site roles.
          </p>
        </div>

        <InterestList
          items={workModes}
          emptyText="No observed work-mode interests yet."
        />
      </section>

      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Technical interests</h2>

          <p>
            Skills associated with your
            recorded career activity.
          </p>
        </div>

        <InterestList
          items={skills}
          emptyText="Explore skill-related jobs to develop these insights."
        />
      </section>
    </div>
  );
}