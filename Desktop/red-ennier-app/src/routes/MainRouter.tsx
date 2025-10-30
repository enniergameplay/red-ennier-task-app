// src/routes/MainRouter.tsx
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'

import Navbar from '../components/Navbar'
import TasksManager from '../components/TasksManager'
import TaskForm from '../components/TaskForm'
import TechniciansManager from '../components/TechniciansManager'
import CustomersManager from '../components/CustomersManager'
import ServiceTypesManager from '../components/ServiceTypesManager'

const MainRouter: React.FC = () => {
  return (
    <Router>
      <Navbar />
      <div className='p-4'>
        <Routes>
          <Route path='/' element={<TasksManager />} />
          <Route path='/tasks' element={<TasksManager />} />
          <Route
            path='/tasks/new'
            element={<TaskForm onClose={() => {}} taskToEdit={null} />}
          />
          <Route path='/technicians' element={<TechniciansManager />} />
          <Route path='/customers' element={<CustomersManager />} />
          <Route path='/services' element={<ServiceTypesManager />} />
        </Routes>
      </div>
    </Router>
  )
}

export default MainRouter
