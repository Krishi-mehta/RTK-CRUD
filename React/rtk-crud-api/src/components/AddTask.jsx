import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useDispatch } from 'react-redux';
import {
  Box,
  TextField,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { addTask } from '../features/taskSlice';

const AddTask = () => {


    const [title,setTitle] = useState('')
    const [description,setDescription] = useState('')
    const [status,setStatus] = useState('')
    const dispatch = useDispatch()

    const handleSubmit = (e) => {
        e.preventDefault()
        const newTask = {
            id: uuidv4(),
            title,
            description,
            status
        }
        dispatch(addTask(newTask))
        setTitle('')
        setDescription('')
        setStatus('To Do')
    }
  return (
    <Box
    component="form"
    onSubmit={handleSubmit}
    sx={{
      maxWidth: 1000,
      mx: 'auto',
      p: 3,
      mt: 4,
      border: '1px solid #ccc',
      borderRadius: 2,
      boxShadow: 2,
      bgcolor: '#fff',
    }}
  >
    <Typography variant="h5" fontWeight="bold" mb={2}>
      Add New Task
    </Typography>

    <TextField
      label="Task Title"
      placeholder="Enter task title"
      fullWidth
      sx={{ mb: 2 }}
      value={title}
      onChange={(e)=>setTitle(e.target.value)}
      required
    />

    <TextField
      label="Task Description"
      placeholder="Enter task description"
      multiline
      rows={4}
      fullWidth
      sx={{ mb: 2 }}
      value={description}
      onChange={(e)=>setDescription(e.target.value)}
    />

    <FormControl fullWidth sx={{ mb: 3 }}>
      <InputLabel>Status</InputLabel>
      <Select label="Status" defaultValue="To Do" 
      value={status}
      onChange={(e)=>setStatus(e.target.value)}
      required>
        <MenuItem value="To Do">To Do</MenuItem>
        <MenuItem value="In Progress">In Progress</MenuItem>
        <MenuItem value="Completed">Completed</MenuItem>
      </Select>
    </FormControl>

    <Button type='submit' variant="contained" fullWidth color="primary">
      Add Task
    </Button>
  </Box>
  )
}

export default AddTask