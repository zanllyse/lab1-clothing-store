export default function errorHandler(error, req, res, next) {
  if (error.code === 'P2002') return res.status(409).json({ error: 'Запис з таким унікальним значенням уже існує' });
  if (error.code === 'P2025') return res.status(404).json({ error: 'Запис не знайдено' });
  if (error.code === 'P2003') return res.status(400).json({ error: 'Неможливо виконати операцію: пов’язаний запис відсутній' });
  console.error(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  return res.status(status).json({ error: status >= 500 ? 'Внутрішня помилка сервера' : error.message });
}
