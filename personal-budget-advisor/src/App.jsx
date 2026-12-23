
import React, { useState } from "react";
import "./App.css";

const initialData = {
  income: 3000,
  housing: 800,
  food: 400,
  transportation: 200,
  utilities: 150,
  healthcare: 100,
  entertainment: 200,
  other: 150,
  debt: 250,
  savings: 300,
  savingsGoal: 500,
};

const expenseCategories = [
  { key: "housing", label: "Housing", icon: "🏠", color: "#6366f1" },
  { key: "food", label: "Food & Groceries", icon: "🛒", color: "#f59e0b" },
  { key: "transportation", label: "Transportation", icon: "🚗", color: "#06b6d4" },
  { key: "utilities", label: "Utilities", icon: "💡", color: "#8b5cf6" },
  { key: "healthcare", label: "Healthcare", icon: "🏥", color: "#ec4899" },
  { key: "entertainment", label: "Entertainment", icon: "🎮", color: "#10b981" },
  { key: "other", label: "Other Expenses", icon: "📦", color: "#64748b" },
  { key: "debt", label: "Debt Payments", icon: "💳", color: "#ef4444" },
];

function analyzeBudget(data) {
  const income = Number(data.income) || 0;

  const expenses = expenseCategories.reduce(
    (sum, item) => sum + (Number(data[item.key]) || 0),
    0
  );

  const totalExpenses = expenses;
  const savings = Number(data.savings) || 0;
  const savingsGoal = Number(data.savingsGoal) || 0;

  const remaining = income - totalExpenses - savings;

  const savingsRate = income > 0
    ? (savings / income) * 100
    : 0;

  const debtRatio = income > 0
    ? (Number(data.debt) / income) * 100
    : 0;

  const housingRatio = income > 0
    ? (Number(data.housing) / income) * 100
    : 0;

  const spendingRatio = income > 0
    ? (totalExpenses / income) * 100
    : 0;

  const needs = Number(data.housing) +
    Number(data.food) +
    Number(data.transportation) +
    Number(data.utilities) +
    Number(data.healthcare);

  const wants = Number(data.entertainment) +
    Number(data.other);

  const needsRatio = income > 0 ? needs / income * 100 : 0;
  const wantsRatio = income > 0 ? wants / income * 100 : 0;

  // Rule-based expert system
  const rules = [];
  let score = 100;

  if (income <= 0) {
    return {
      valid: false,
      message: "Please enter a valid monthly income."
    };
  }

  if (remaining < 0) {
    rules.push({
      type: "danger",
      title: "Budget Deficit Detected",
      message: `Your expenses and savings exceed your income by $${Math.abs(remaining).toFixed(2)}. Reduce spending immediately.`
    });
    score -= 35;
  } else if (remaining === 0) {
    rules.push({
      type: "warning",
      title: "No Available Cash",
      message: "Your entire income is allocated. Create a small financial buffer."
    });
    score -= 15;
  } else {
    rules.push({
      type: "success",
      title: "Positive Cash Flow",
      message: `You have $${remaining.toFixed(2)} remaining each month.`
    });
  }

  if (savingsRate < 10) {
    rules.push({
      type: "warning",
      title: "Low Savings Rate",
      message: "Your savings are below 10% of your income. Consider increasing your monthly savings."
    });
    score -= 15;
  } else if (savingsRate >= 20) {
    rules.push({
      type: "success",
      title: "Excellent Savings Habit",
      message: "You are saving at least 20% of your monthly income."
    });
  } else {
    rules.push({
      type: "info",
      title: "Moderate Savings",
      message: "Your savings rate is reasonable, but you could work toward 20%."
    });
    score -= 5;
  }

  if (debtRatio > 40) {
    rules.push({
      type: "danger",
      title: "High Debt Burden",
      message: "Your monthly debt payments exceed 40% of income. Prioritize managing debt."
    });
    score -= 20;
  } else if (debtRatio > 30) {
    rules.push({
      type: "warning",
      title: "Elevated Debt Burden",
      message: "Your debt payments are relatively high compared with your income."
    });
    score -= 10;
  }

  if (housingRatio > 35) {
    rules.push({
      type: "warning",
      title: "High Housing Costs",
      message: "Housing consumes more than 35% of your income. Review housing costs if possible."
    });
    score -= 10;
  }

  if (wantsRatio > 30) {
    rules.push({
      type: "warning",
      title: "High Discretionary Spending",
      message: "Entertainment and other discretionary expenses exceed 30% of income."
    });
    score -= 10;
  }

  if (spendingRatio > 80) {
    rules.push({
      type: "warning",
      title: "High Overall Spending",
      message: "More than 80% of your income goes toward expenses."
    });
    score -= 10;
  }

  if (savings < savingsGoal) {
    rules.push({
      type: "info",
      title: "Savings Goal Not Met",
      message: `You need an additional $${(savingsGoal - savings).toFixed(2)} monthly to reach your savings goal.`
    });
  } else {
    rules.push({
      type: "success",
      title: "Savings Goal Achieved",
      message: "You are meeting your monthly savings target."
    });
  }

  score = Math.max(0, Math.min(100, score));

  let health;
  if (score >= 85) health = "Excellent";
  else if (score >= 70) health = "Good";
  else if (score >= 50) health = "Fair";
  else health = "Needs Improvement";

  const recommendations = [];

  if (remaining < 0) {
    recommendations.push("Reduce non-essential spending to eliminate your monthly deficit.");
  }

  if (savingsRate < 20) {
    recommendations.push(`Try gradually increasing your savings toward $${(income * 0.2).toFixed(2)} per month.`);
  }

  if (housingRatio > 35) {
    recommendations.push("Review housing expenses and explore affordable alternatives.");
  }

  if (wantsRatio > 30) {
    recommendations.push("Set a spending limit for entertainment and discretionary purchases.");
  }

  if (debtRatio > 30) {
    recommendations.push("Create a structured debt repayment plan and review interest rates.");
  }

  if (remaining > 0 && savingsRate < 20) {
    recommendations.push("Allocate part of your remaining cash to emergency savings.");
  }

  if (recommendations.length === 0) {
    recommendations.push("Maintain your current spending habits and review your budget monthly.");
  }

  return {
    valid: true,
    totalExpenses,
    remaining,
    savingsRate,
    debtRatio,
    housingRatio,
    spendingRatio,
    needs,
    wants,
    needsRatio,
    wantsRatio,
    score,
    health,
    rules,
    recommendations,
  };
}

export default function App() {
  const [data, setData] = useState(initialData);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const updateField = (key, value) => {
    setData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const analyze = () => {
    const analysis = analyzeBudget(data);
    setResult(analysis);
    setActiveTab("overview");
  };

  const reset = () => {
    setData(initialData);
    setResult(null);
    setActiveTab("overview");
  };

  const formatMoney = value =>
    "$" + Number(value || 0).toLocaleString("en-US", {
      maximumFractionDigits: 2
    });

  const progress = (value, total) =>
    total > 0 ? Math.min((value / total) * 100, 100) : 0;

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>BudgetWise</h2>
            <span>Smart Financial Advisor</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>

        {[
          ["overview", "▦", "Dashboard"],
          ["income", "↗", "Income & Expenses"],
          ["analysis", "◈", "Expert Analysis"],
        ].map(([id, icon, label]) => (
          <button
            key={id}
            className={`nav-item ${activeTab === id ? "active" : ""}`}
            onClick={() => setActiveTab(id)}
          >
            <span>{icon}</span> {label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✧</div>
            <strong>Financial Freedom</strong>
            <p>Small steps today create a better financial future.</p>
          </div>
          <span className="version">BUDGETWISE v1.0</span>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Personal Budget</span>
            <h1>Personal Budget Advisor</h1>
          </div>
          <div className="top-actions">
            <span className="status-dot"></span>
            Expert System Online
          </div>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">YOUR FINANCIAL ASSISTANT</span>
            <h2>Take control of your money.</h2>
            <p>Enter your financial information and let the expert system analyze your budget.</p>
          </div>
          <div className="welcome-icon">💰</div>
        </section>

        {activeTab === "income" && (
          <section className="panel input-panel">
            <div className="section-heading">
              <div>
                <span className="eyebrow">FINANCIAL INPUT</span>
                <h2>Income & Expenses</h2>
                <p>Enter your monthly financial information.</p>
              </div>
              <span className="section-icon">📝</span>
            </div>

            <div className="form-section">
              <h3>Monthly Income</h3>
              <div className="field">
                <label>Net Monthly Income ($)</label>
                <input
                  type="number"
                  min="0"
                  value={data.income}
                  onChange={e => updateField("income", e.target.value)}
                />
              </div>
            </div>

            <div className="form-section">
              <h3>Monthly Expenses</h3>
              <div className="input-grid">
                {expenseCategories.map(item => (
                  <div className="field" key={item.key}>
                    <label>{item.icon} {item.label} ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={data[item.key]}
                      onChange={e => updateField(item.key, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="form-section">
              <h3>Savings Information</h3>
              <div className="input-grid">
                <div className="field">
                  <label>Monthly Savings ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={data.savings}
                    onChange={e => updateField("savings", e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Monthly Savings Goal ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={data.savingsGoal}
                    onChange={e => updateField("savingsGoal", e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="button-row">
              <button className="btn-secondary" onClick={reset}>
                Reset
              </button>
              <button className="btn-primary" onClick={analyze}>
                ✦ Analyze My Budget
              </button>
            </div>
          </section>
        )}

        {activeTab === "overview" && (
          <>
            <section className="stats-grid">
              <Stat
                title="Monthly Income"
                value={formatMoney(data.income)}
                icon="↗"
                color="purple"
              />
              <Stat
                title="Total Expenses"
                value={formatMoney(expenseCategories.reduce(
                  (sum, item) => sum + (Number(data[item.key]) || 0), 0
                ))}
                icon="↘"
                color="orange"
              />
              <Stat
                title="Monthly Savings"
                value={formatMoney(data.savings)}
                icon="◈"
                color="green"
              />
              <Stat
                title="Savings Goal"
                value={formatMoney(data.savingsGoal)}
                icon="◎"
                color="blue"
              />
            </section>

            <section className="dashboard-grid">
              <div className="panel">
                <div className="section-heading">
                  <div>
                    <h3>Budget Distribution</h3>
                    <p>Monthly expense breakdown</p>
                  </div>
                  <span className="muted-tag">MONTHLY</span>
                </div>

                {expenseCategories.map(item => (
                  <div className="budget-row" key={item.key}>
                    <div className="budget-info">
                      <span>{item.icon} {item.label}</span>
                      <strong>{formatMoney(data[item.key])}</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${progress(data[item.key], data.income)}%`,
                          background: item.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="panel health-panel">
                <div className="section-heading">
                  <div>
                    <h3>Financial Health</h3>
                    <p>Expert system assessment</p>
                  </div>
                  <span>✧</span>
                </div>

                {result?.valid ? (
                  <>
                    <div className="score-circle" style={{
                      "--score": `${result.score * 3.6}deg`
                    }}>
                      <div>
                        <strong>{result.score}</strong>
                        <span>/100</span>
                      </div>
                    </div>
                    <h2 className="health-title">{result.health}</h2>
                    <p className="health-description">
                      Your financial health assessment is based on your income, expenses, savings and debt.
                    </p>
                  </>
                ) : (
                  <div className="empty-state">
                    <div>📊</div>
                    <h3>Analysis Required</h3>
                    <p>Enter your financial data to calculate your financial health score.</p>
                    <button
                      className="btn-primary"
                      onClick={() => setActiveTab("income")}
                    >
                      Enter Financial Data
                    </button>
                  </div>
                )}
              </div>
            </section>

            <section className="panel cash-panel">
              <div className="section-heading">
                <div>
                  <h3>Monthly Cash Flow</h3>
                  <p>Income minus expenses and planned savings</p>
                </div>
                <span className="cash-icon">💵</span>
              </div>

              <div className="cash-grid">
                <div>
                  <span>Monthly Income</span>
                  <strong>{formatMoney(data.income)}</strong>
                </div>
                <div>
                  <span>Total Expenses</span>
                  <strong className="negative">
                    -{formatMoney(expenseCategories.reduce(
                      (sum, item) => sum + Number(data[item.key] || 0), 0
                    ))}
                  </strong>
                </div>
                <div>
                  <span>Planned Savings</span>
                  <strong className="negative">-{formatMoney(data.savings)}</strong>
                </div>
                <div>
                  <span>Available Balance</span>
                  <strong className={
                    result?.valid && result.remaining < 0 ? "negative" : "positive"
                  }>
                    {formatMoney(
                      Number(data.income) -
                      expenseCategories.reduce(
                        (sum, item) => sum + Number(data[item.key] || 0), 0
                      ) -
                      Number(data.savings)
                    )}
                  </strong>
                </div>
              </div>
            </section>

            <div className="analyze-banner">
              <div>
                <h3>Ready for your financial assessment?</h3>
                <p>Let the expert system evaluate your spending and provide recommendations.</p>
              </div>
              <button
                className="btn-primary"
                onClick={() => setActiveTab("income")}
              >
                Update Budget →
              </button>
            </div>
          </>
        )}

        {activeTab === "analysis" && (
          <section className="analysis-content">

            {!result?.valid ? (
              <div className="panel empty-state">
                <div>🧠</div>
                <h2>No Analysis Available</h2>
                <p>Submit your financial information to start the expert system.</p>
                <button className="btn-primary" onClick={() => setActiveTab("income")}>
                  Enter Your Data
                </button>
              </div>
            ) : (
              <>
                <div className="panel">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">AI-STYLE RULE ENGINE</span>
                      <h2>Expert System Results</h2>
                      <p>Financial conclusions generated by predefined decision rules.</p>
                    </div>
                    <span className="section-icon">🧠</span>
                  </div>

                  <div className="result-summary">
                    <div>
                      <span>Financial Health Score</span>
                      <h2>{result.score}/100</h2>
                      <strong>{result.health}</strong>
                    </div>
                    <div>
                      <span>Available Monthly Cash</span>
                      <h2>{formatMoney(result.remaining)}</h2>
                      <strong>{result.remaining >= 0 ? "Positive balance" : "Budget deficit"}</strong>
                    </div>
                  </div>
                </div>

                <div className="panel">
                  <h3>Rule-Based Findings</h3>
                  <p className="subtext">The following rules were triggered by your financial information.</p>

                  {result.rules.map((rule, index) => (
                    <div className={`rule-card ${rule.type}`} key={index}>
                      <span className="rule-icon">
                        {rule.type === "success" ? "✓" :
                         rule.type === "danger" ? "!" :
                         rule.type === "warning" ? "⚠" : "i"}
                      </span>
                      <div>
                        <strong>{rule.title}</strong>
                        <p>{rule.message}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <h3>Budget Rule Evaluation</h3>
                  <p className="subtext">The 50/30/20 guideline is used as a general budgeting reference.</p>

                  {[
                    ["Needs", result.needs, 50, result.needsRatio],
                    ["Wants", result.wants, 30, result.wantsRatio],
                    ["Savings", Number(data.savings), 20, result.savingsRate],
                  ].map(([name, amount, target, actual]) => (
                    <div className="comparison-row" key={name}>
                      <div>
                        <strong>{name}</strong>
                        <span>{formatMoney(amount)} · {actual.toFixed(1)}%</span>
                      </div>
                      <div className="comparison-track">
                        <div style={{ width: `${Math.min(actual, 100)}%` }} />
                      </div>
                      <small>Guideline: {target}%</small>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <h3>Expert Recommendations</h3>
                  <p className="subtext">Suggested actions based on your financial assessment.</p>

                  {result.recommendations.map((item, index) => (
                    <div className="recommendation" key={index}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{item}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        <footer>
          <span>BudgetWise © 2026</span>
          <span>Personal Budget Advisor Expert System</span>
        </footer>
      </main>
    </div>
  );
}

function Stat({ title, value, icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <span>{title}</span>
      <h2>{value}</h2>
      <small>Monthly financial data</small>
    </div>
  );
}
