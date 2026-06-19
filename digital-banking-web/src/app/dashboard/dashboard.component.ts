import { AfterViewInit, Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
// @ts-ignore
import Chart from 'chart.js/auto';

// Palette premium sur fond noir
const COLORS = {
  violet:       '#8b5cf6',
  violetDark:   '#6d28d9',
  cyan:         '#06b6d4',
  cyanDark:     '#0e7490',
  amber:        '#f59e0b',
  amberDark:    '#b45309',
  rose:         '#f43f5e',
  roseDark:     '#9f1239',
  white:        'rgba(255,255,255,0.85)',
  gridLine:     'rgba(255,255,255,0.06)',
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {
  stats: any = null;
  loading = true;
  error = false;
  private accountsChart: any;
  private operationsChart: any;

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    this.fetchStats();
  }

  ngAfterViewInit(): void {}

  fetchStats(): void {
    this.loading = true;
    this.error = false;
    this.http.get<any>(environment.backendHost + '/accounts/stats').subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
        setTimeout(() => { this.renderCharts(); }, 150);
      },
      error: (err) => {
        this.error = true;
        this.loading = false;
        console.error(err);
      }
    });
  }

  renderCharts(): void {
    const accountsCtx = document.getElementById('accountsChart') as HTMLCanvasElement;
    const operationsCtx = document.getElementById('operationsChart') as HTMLCanvasElement;

    // ---- Doughnut Chart: Account Distribution ----
    if (accountsCtx) {
      if (this.accountsChart) this.accountsChart.destroy();
      this.accountsChart = new Chart(accountsCtx, {
        type: 'doughnut',
        data: {
          labels: ['Current Accounts', 'Saving Accounts'],
            datasets: [{
            data: [this.stats.currentAccountsCount, this.stats.savingAccountsCount],
            backgroundColor: [COLORS.violet, COLORS.cyan],
            borderColor: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.08)'],
            borderWidth: 3,
            hoverBackgroundColor: [COLORS.violetDark, COLORS.cyanDark],
            hoverOffset: 10,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: COLORS.white,
                boxWidth: 14,
                boxHeight: 14,
                padding: 20,
                font: { family: 'Inter, sans-serif', size: 13, weight: '500' }
              }
            },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.95)',
              titleColor: COLORS.white,
              bodyColor: 'rgba(255,255,255,0.6)',
              borderColor: 'rgba(255,255,255,0.08)',
              borderWidth: 1,
              padding: 14,
              cornerRadius: 10
            }
          }
        }
      });
    }

    // ---- Bar Chart: Credit vs Debit ----
    if (operationsCtx) {
      if (this.operationsChart) this.operationsChart.destroy();
      this.operationsChart = new Chart(operationsCtx, {
        type: 'bar',
        data: {
          labels: ['Credits', 'Debits'],
          datasets: [{
            label: 'Total Amount (€)',
            data: [this.stats.totalCreditAmount, this.stats.totalDebitAmount],
            backgroundColor: [
              'rgba(6, 182, 212, 0.80)',   // cyan for credits
              'rgba(244, 63, 94, 0.80)',   // rose for debits
            ],
            borderColor: [
              COLORS.cyan,
              COLORS.rose,
            ],
            borderWidth: 2,
            borderRadius: 10,
            borderSkipped: false,
            maxBarThickness: 70,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(0, 0, 0, 0.95)',
              titleColor: COLORS.white,
              bodyColor: 'rgba(255,255,255,0.6)',
              borderColor: 'rgba(255,255,255,0.08)',
              borderWidth: 1,
              padding: 14,
              cornerRadius: 10,
              callbacks: {
                label: (ctx: any) => ` €${ctx.raw.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}`
              }
            }
          },
          scales: {
            x: {
              grid: { color: COLORS.gridLine },
              ticks: {
                color: COLORS.white,
                font: { family: 'Inter, sans-serif', size: 13, weight: '600' }
              }
            },
            y: {
              beginAtZero: true,
              grid: { color: COLORS.gridLine },
              ticks: {
                color: 'rgba(255,255,255,0.55)',
                font: { family: 'Inter, sans-serif', size: 11 },
                callback: (value: any) => '€' + value.toLocaleString('fr-FR')
              }
            }
          }
        }
      });
    }
  }
}
