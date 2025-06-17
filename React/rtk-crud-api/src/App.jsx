import { Container, Typography } from '@mui/material';
import TaskList from './components/TaskList';
import AddTask from './components/AddTask';

function App() {
  return (
    <Container maxWidth="md" style={{ marginTop: '2rem' }}>
      <Typography variant="h4" color="primary" gutterBottom>
        Task Manager
      </Typography>
      <AddTask/>
      <TaskList />
    </Container>
  );
}

export default App;
