import { Module } from '@nestjs/common';
import { TasksModule } from './tasks/tasks.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';

@Module({
  imports: [
    TasksModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'zangee3',
      password: 'mohamahm',
      database: 'jira-mini',
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthModule,
    ProjectsModule,
  ],
})
export class AppModule {}
