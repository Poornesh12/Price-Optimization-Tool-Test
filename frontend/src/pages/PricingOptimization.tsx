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
  Chip,
} from '@mui/material';
import { Refresh as RefreshIcon, AttachMoney as AttachMoneyIcon } from '@mui/icons-material';
import { pricingOptimizationAPI, productsAPI } from '../services/api';
import type { PricingOptimization } from '../types';

const PricingOptimizationPage: React.FC = () => {
  const [optimizations, setOptimizations] = useState<PricingOptimization[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchOptimizations();
    fetchCategories();
  }, [selectedCategory]);

  const fetchOptimizations = async () => {
    try {
      setLoading(true);
      const data = await pricingOptimizationAPI.getAll(selectedCategory || undefined);
      setOptimizations(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load pricing optimizations');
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

  const handleUpdateOptimizations = async () => {
    try {
      setLoading(true);
      await pricingOptimizationAPI.update();
      setSuccess('Pricing optimizations updated successfully');
      await fetchOptimizations();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError('Failed to update optimizations');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const getPriceDifference = (selling: number, optimized: number) => {
    const diff = optimized - selling;
    const percentage = ((diff / selling) * 100).toFixed(1);
    return { diff, percentage };
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Pricing Optimization
        </Typography>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={handleUpdateOptimizations}
          disabled={loading}
        >
          Update Optimizations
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

      <TableContainer component={Paper}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>Product Name</strong></TableCell>
                <TableCell><strong>Category</strong></TableCell>
                <TableCell><strong>Description</strong></TableCell>
                <TableCell align="right"><strong>Cost Price</strong></TableCell>
                <TableCell align="right"><strong>Current Price</strong></TableCell>
                <TableCell align="right"><strong>Optimized Price</strong></TableCell>
                <TableCell align="center"><strong>Change</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {optimizations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Box sx={{ py: 4 }}>
                      <AttachMoneyIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                      <Typography color="text.secondary">
                        No optimization data available
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                optimizations.map((opt) => {
                  const { diff, percentage } = getPriceDifference(
                    opt.selling_price,
                    opt.optimized_price
                  );
                  const isIncrease = diff > 0;
                  const isDecrease = diff < 0;

                  return (
                    <TableRow key={opt.product_id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight="medium">
                          {opt.product_name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={opt.category}
                          size="small"
                          color="primary"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {opt.description.substring(0, 60)}...
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2" color="text.secondary">
                          ${opt.cost_price.toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body2">
                          ${opt.selling_price.toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography
                          variant="body2"
                          fontWeight="bold"
                          color={
                            isIncrease
                              ? 'success.main'
                              : isDecrease
                              ? 'error.main'
                              : 'text.primary'
                          }
                        >
                          ${opt.optimized_price.toFixed(2)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        {diff !== 0 ? (
                          <Box>
                            <Chip
                              label={`${isIncrease ? '+' : ''}${percentage}%`}
                              size="small"
                              color={isIncrease ? 'success' : 'error'}
                              sx={{ fontWeight: 'bold' }}
                            />
                            <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
                              {isIncrease ? '+' : ''}${diff.toFixed(2)}
                            </Typography>
                          </Box>
                        ) : (
                          <Chip label="No Change" size="small" variant="outlined" />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        )}
      </TableContainer>

      {/* Summary Cards */}
      {optimizations.length > 0 && (
        <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Paper sx={{ p: 2, flex: 1, minWidth: 200 }}>
            <Typography variant="caption" color="text.secondary">
              Total Products
            </Typography>
            <Typography variant="h4" fontWeight="bold">
              {optimizations.length}
            </Typography>
          </Paper>
          <Paper sx={{ p: 2, flex: 1, minWidth: 200 }}>
            <Typography variant="caption" color="text.secondary">
              Avg Current Price
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="primary">
              $
              {(
                optimizations.reduce((sum, opt) => sum + opt.selling_price, 0) /
                optimizations.length
              ).toFixed(2)}
            </Typography>
          </Paper>
          <Paper sx={{ p: 2, flex: 1, minWidth: 200 }}>
            <Typography variant="caption" color="text.secondary">
              Avg Optimized Price
            </Typography>
            <Typography variant="h4" fontWeight="bold" color="success.main">
              $
              {(
                optimizations.reduce((sum, opt) => sum + opt.optimized_price, 0) /
                optimizations.length
              ).toFixed(2)}
            </Typography>
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default PricingOptimizationPage;
