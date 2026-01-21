import React from 'react';
import './css/skeleton.css';

export default function Skeleton({ width, height, borderRadius, style, className = '' }) {
    const styles = {
        width,
        height,
        borderRadius,
        ...style,
    };

    return <div className={`skeleton-loader ${className}`} style={styles} />;
}
