import React from 'react';

import Filter from '../common/Filter';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import { filterTabs } from '../data/HomeOneData/HomeOneData';

const TabFilter = (props) => {
    return (
        <Filter colClass={props.colClass} buttonText={filterTabs[0].text} />
    );
};

export default TabFilter;