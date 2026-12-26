import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Package } from 'lucide-react';
import { Stock } from '../../types/Venta';

interface TarjetasStockProps {
  stock: Stock;
}

export const TarjetasStock: React.FC<TarjetasStockProps> = ({ stock }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-l-4 border-l-gray-400 dark:border-l-gray-500">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock total</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{stock.total.stock}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">Rollos en stock</p>
            </div>
            <Package className="h-10 w-10 text-gray-300 dark:text-gray-600" />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-l-4 border-l-[#0f7a50]">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#0f7a50] dark:text-[#34d399]">Excelente</p>
              <p className="text-3xl font-bold text-[#064e3b] dark:text-white">{stock.excelente.stock}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                Producidos: {stock.excelente.producido} | Vendidos: {stock.excelente.vendido}
              </p>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#0f7a50]/10 dark:bg-[#0f7a50]/20 flex items-center justify-center">
              <span className="text-[#0f7a50] dark:text-[#34d399] font-bold">E</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 border-l-4 border-l-amber-500">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Media</p>
              <p className="text-3xl font-bold text-amber-700 dark:text-white">{stock.media.stock}</p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                Producidos: {stock.media.producido} | Vendidos: {stock.media.vendido}
              </p>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <span className="text-amber-600 dark:text-amber-400 font-bold">M</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
