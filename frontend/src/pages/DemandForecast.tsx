import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Grid,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  ShowChart as ShowChartIcon,
  Close as CloseIcon,
  BarChart as BarChartIcon,
} from '@mui/icons-material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import type { ChartOptions } from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
import { demandForecastAPI, productsAPI } from '../services/api';
import type { DemandForecast } from '../types';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  zoomPlugin
);

const DemandForecastPage: React.FC = () => {
  const [forecasts, setForecasts] = useState<DemandForecast[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Chart dialog states
  const [demandChartOpen, setDemandChartOpen] = useState(false);
  const [priceChartOpen, setPriceChartOpen] = useState(false);

  useEffect(() => {
    fetchForecasts();
    fetchCategories();
  }, [selectedCategory]);

  const fetchForecasts = async () => {
    try {
      setLoading(true);
      const data = await demandForecastAPI.getAll(selectedCategory || undefined);
      setForecasts(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load demand forecasts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const cats = await productsAPI.getCategories();
      setCategories(cats);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const handleUpdateForecasts = async () => {
    try {
      setLoading(true);
      await demandForecastAPI.update();
      setSuccess('Demand forecasts updated successfully');
      await fetchForecasts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to update forecasts');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Prepare chart data
  const chartData = {
    labels: forecasts.map((f) => f.product_name),
    datasets: [
      {
        label: 'Demand Forecast',
        data: forecasts.map((f) => f.demand_forecast),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
      },
      {
        label: 'Units Sold',
        data: forecasts.map((f) => f.units_sold),
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.4,
      },
    ],
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Demand Forecast vs Units Sold (Scroll to zoom, drag to pan)',
        font: {
          size: 18,
          weight: 'bold',
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y.toLocaleString();
            }
            return label;
          },
        },
      },
      zoom: {
        zoom: {
          wheel: {
            enabled: true,
          },
          pinch: {
            enabled: true,
          },
          mode: 'xy',
        },
        pan: {
          enabled: true,
          mode: 'xy',
        },
        limits: {
          y: { min: 0, max: 'original' },
          x: { min: 'original', max: 'original' },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function (value) {
            return value.toLocaleString();
          },
        },
      },
    },
  };

  // Price vs Demand chart
  const priceVsDemandData = {
    labels: forecasts.map((f) => f.product_name),
    datasets: [
      {
        label: 'Selling Price ($)',
        data: forecasts.map((f) => f.selling_price),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        yAxisID: 'y',
        tension: 0.4,
      },
      {
        label: 'Demand Forecast',
        data: forecasts.map((f) => f.demand_forecast),
        borderColor: 'rgb(255, 206, 86)',
        backgroundColor: 'rgba(255, 206, 86, 0.2)',
        yAxisID: 'y1',
        tension: 0.4,
      },
    ],
  };

  const priceVsDemandOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Selling Price vs Demand Forecast (Scroll to zoom, drag to pan)',
        font: {
          size: 18,
          weight: 'bold',
        },
      },
      zoom: {
        zoom: {
          wheel: {
            enabled: true,
          },
          pinch: {
            enabled: true,
          },
          mode: 'xy',
        },
        pan: {
          enabled: true,
          mode: 'xy',
        },
        limits: {
          y: { min: 0, max: 'original' },
          y1: { min: 0, max: 'original' },
          x: { min: 'original', max: 'original' },
        },
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'Price ($)',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'Demand',
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Demand Forecast
        </Typography>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={handleUpdateForecasts}
          disabled={loading}
        >
          Update Forecasts
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          select
          label="Filter by Category"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          sx={{ minWidth: 250 }}
        >
          <MenuItem value="">All Categories</MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {cat}
            </MenuItem>
          ))}
        </TextField>
      </Paper>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Chart Buttons */}
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                  },
                }}
                onClick={() => setDemandChartOpen(true)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <ShowChartIcon sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        Demand Forecast Analysis
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        View demand forecast vs units sold
                      </Typography>
                    </Box>
                  </Box>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<ShowChartIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDemandChartOpen(true);
                    }}
                  >
                    Open Chart
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card
                sx={{
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 6,
                  },
                }}
                onClick={() => setPriceChartOpen(true)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <BarChartIcon sx={{ fontSize: 40, color: 'secondary.main', mr: 2 }} />
                    <Box>
                      <Typography variant="h6" fontWeight="bold">
                        Price vs Demand Analysis
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        View selling price vs demand forecast
                      </Typography>
                    </Box>
                  </Box>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<BarChartIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPriceChartOpen(true);
                    }}
                  >
                    Open Chart
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Table */}
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Product Name</strong></TableCell>
                  <TableCell><strong>Category</strong></TableCell>
                  <TableCell align="right"><strong>Cost Price</strong></TableCell>
                  <TableCell align="right"><strong>Selling Price</strong></TableCell>
                  <TableCell align="right"><strong>Stock Available</strong></TableCell>
                  <TableCell align="right"><strong>Units Sold</strong></TableCell>
                  <TableCell align="right"><strong>Demand Forecast</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {forecasts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Box sx={{ py: 4 }}>
                        <TrendingUpIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                        <Typography color="text.secondary">
                          No forecast data available
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  forecasts.map((forecast) => (
                    <TableRow key={forecast.product_id} hover>
                      <TableCell>{forecast.product_name}</TableCell>
                      <TableCell>{forecast.category}</TableCell>
                      <TableCell align="right">${forecast.cost_price.toFixed(2)}</TableCell>
                      <TableCell align="right">${forecast.selling_price.toFixed(2)}</TableCell>
                      <TableCell align="right">{forecast.stock_available.toLocaleString()}</TableCell>
                      <TableCell align="right">{forecast.units_sold.toLocaleString()}</TableCell>
                      <TableCell align="right">
                        <Typography
                          fontWeight="bold"
                          color={
                            forecast.demand_forecast > forecast.units_sold
                              ? 'success.main'
                              : 'warning.main'
                          }
                        >
                          {forecast.demand_forecast.toLocaleString()}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}

      {/* Demand Forecast Chart Dialog */}
      <Dialog
        open={demandChartOpen}
        onClose={() => setDemandChartOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight="bold">
              Demand Forecast Analysis
            </Typography>
            <IconButton onClick={() => setDemandChartOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ height: 500, pt: 2 }}>
            <Line data={chartData} options={chartOptions} />
          </Box>
        </DialogContent>
      </Dialog>

      {/* Price vs Demand Chart Dialog */}
      <Dialog
        open={priceChartOpen}
        onClose={() => setPriceChartOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight="bold">
              Price vs Demand Analysis
            </Typography>
            <IconButton onClick={() => setPriceChartOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ height: 500, pt: 2 }}>
            <Line data={priceVsDemandData} options={priceVsDemandOptions} />
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default DemandForecastPage;
