import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { deleteTask, fetchTodo } from '../features/taskSlice';
import {
  Paper,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  Box,
  Stack,
} from '@mui/material';
import EditTask from './EditTask';

const TaskList = () => {
  const tasks = useSelector((state) => state.tasks.tasks);
  const loading = useSelector((state) => state.tasks.loading);
  const error = useSelector((state) => state.tasks.error);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchTodo());
  }, [dispatch]);

  const handleDelete = (id) => {
    dispatch(deleteTask(id))
  }

  if (loading) {
    return (
      <Typography align="center" color="primary" sx={{ mt: 3 }}>
        Task Loading...
      </Typography>
    );
  }

  if (error) {
    return (
      <Typography align="center" color="error" sx={{ mt: 3 }}>
        There is an error: {error}
      </Typography>
    );
  }

  return (
    <Box maxWidth="600px" mx="auto" p={2}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        Tasks
      </Typography>
      <List>
        {tasks.map((task) => (
          <Paper
            key={task.id}
            sx={{
              mb: 2,
              p: 2,
              position: "relative", // fixed typo: was "abosu"
              zIndex: 1,
            }}
            elevation={3}
          >
            <ListItem
              secondaryAction={
                <Stack direction="row" spacing={2}>
                  <EditTask task={task}  />
                  <Button variant="contained" color="error" onClick={() => handleDelete(task.id)}>
                    Delete
                  </Button>
                </Stack>
              }
            >
              <ListItemText
                primary={
                  <Typography variant="subtitle1" fontWeight="bold">
                    {task.title}
                  </Typography>
                }
                secondary={
                  <>
                    {task.description && (
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        component="span"
                      >
                        {task.description}
                      </Typography>
                    )}
                    <br />
                    <Typography
                      variant="body2"
                      color="primary"
                      fontWeight="medium"
                      component="span"
                    >
                      Status: {task.status}
                    </Typography>
                  </>
                }
              />
            </ListItem>
          </Paper>
        ))}
      </List>
    </Box>
  );
};

export default TaskList;
