<template>
  <main class="app">
    <header class="app__header">
      <p class="app__eyebrow">Draev Management</p>
      <h1>Заявки и аналитика для команды</h1>
      <p class="app__lead">
        Мини-CRM для одной организации: работник создает заявку, менеджер и
        руководитель получают обзор и аналитику.
      </p>
      <div class="app__actions">
        <button class="btn btn--primary" type="button">Новая заявка</button>
        <button class="btn btn--ghost" type="button">Список заявок</button>
      </div>
    </header>

    <section class="app__panel">
      <div class="panel__header">
        <h2>Сегодня</h2>
        <span class="panel__badge">Пока без данных</span>
      </div>
      <div class="panel__grid">
        <article class="panel__card">
          <h3>Новые заявки</h3>
          <p class="panel__metric">0</p>
        </article>
        <article class="panel__card">
          <h3>В работе</h3>
          <p class="panel__metric">0</p>
        </article>
        <article class="panel__card">
          <h3>Закрыто</h3>
          <p class="panel__metric">0</p>
        </article>
      </div>
      <p class="panel__note">
        Дальше подключим реальную аналитику и таблицу заявок.
      </p>
    </section>
  </main>
</template>