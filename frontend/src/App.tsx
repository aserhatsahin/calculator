import { defaultApiConfig } from './api/apiConfig';
import { createCalculatorApi } from './api/calculatorApi';
import { createHttpClient } from './api/httpClient';
import styles from './App.module.css';
import { Calculator } from './components/Calculator';

const api = createCalculatorApi(createHttpClient(defaultApiConfig));

export function App() {
  return (
    <main className={styles.app}>
      <h1 className={styles.title}>Calculator</h1>
      <Calculator api={api} />
    </main>
  );
}
