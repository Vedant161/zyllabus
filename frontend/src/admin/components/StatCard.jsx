import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown } from 'lucide-react';

const StatCard = ({ label, value, subtext, icon, color, trend = 'up' }) => (
  <motion.div 
    className="card stat-card" 
    whileHover={{ y: -5 }}
  >
    <div className="stat-icon-wrap" style={{ color }}>
      {icon}
    </div>
    <div className="stat-card-val">{value}</div>
    <div className="stat-card-lbl">{label}</div>
    <div className={`stat-trend ${trend}`}>
      {trend === 'up' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
      {subtext}
    </div>
  </motion.div>
);

export default StatCard;
