import React from 'react';

const FilterBar = ({
    filter,
    onFilterChange
}) => {
    const handleChange = (key, value) => {
        onFilterChange({ ...filter, [key]: value });
    };

    return (
        <div className="filter-bar" style={{ display: 'flex', gap: '10px', padding: '10px', background: '#1a1a1a', borderBottom: '1px solid #333' }}>
            <input
                type="text"
                placeholder="Search..."
                value={filter.search}
                onChange={(e) => handleChange('search', e.target.value)}
                style={{ flex: 2 }}
            />

            <select
                value={filter.level}
                onChange={(e) => handleChange('level', e.target.value)}
                style={{ flex: 1, padding: '0.6em' }}
            >
                <option value="">All Levels</option>
                <option value="V">Verbose</option>
                <option value="D">Debug</option>
                <option value="I">Info</option>
                <option value="W">Warning</option>
                <option value="E">Error</option>
                <option value="A">Assert</option>
            </select>

            <input
                type="text"
                placeholder="Tag"
                value={filter.tag}
                onChange={(e) => handleChange('tag', e.target.value)}
                style={{ flex: 1 }}
            />

            <input
                type="text"
                placeholder="PID"
                value={filter.pid}
                onChange={(e) => handleChange('pid', e.target.value)}
                style={{ flex: 0.5 }}
            />
        </div>
    );
};

export default FilterBar;
