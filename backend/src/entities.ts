import "reflect-metadata"
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm"

@Entity("admin_users")
export class AdminUser {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: "varchar", length: 190, unique: true })
  email!: string

  @Column({ type: "varchar", length: 255 })
  passwordHash!: string
}

@Entity("site_documents")
export class SiteDocument {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: "json" })
  draft!: Record<string, unknown>

  @Column({ type: "json" })
  published!: Record<string, unknown>

  @UpdateDateColumn({ type: "datetime" })
  updatedAt!: Date
}

@Entity("contact_messages")
export class ContactMessage {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: "varchar", length: 80 })
  name!: string

  @Column({ type: "varchar", length: 190 })
  email!: string

  @Column({ type: "varchar", length: 40 })
  topic!: string

  @Column({ type: "text" })
  message!: string

  @CreateDateColumn({ type: "datetime" })
  createdAt!: Date
}

@Entity("visitor_notes")
export class VisitorNote {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: "varchar", length: 80 })
  name!: string

  @Column({ type: "text" })
  note!: string

  @CreateDateColumn({ type: "datetime" })
  createdAt!: Date
}

@Entity("arcade_scores")
export class ArcadeScore {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: "varchar", length: 64 })
  visitorId!: string

  @Column({ type: "varchar", length: 80 })
  name!: string

  @Column({ type: "varchar", length: 190, default: "" })
  email!: string

  @Column({ type: "varchar", length: 20 })
  game!: string

  @Column({ type: "int" })
  score!: number

  @CreateDateColumn({ type: "datetime" })
  createdAt!: Date
}

@Entity("arcade_drawings")
export class ArcadeDrawing {
  @PrimaryGeneratedColumn()
  id!: number

  @Column({ type: "varchar", length: 64 })
  visitorId!: string

  @Column({ type: "varchar", length: 80 })
  name!: string

  @Column({ type: "varchar", length: 190, default: "" })
  email!: string

  @Column({ type: "varchar", length: 255 })
  url!: string

  @CreateDateColumn({ type: "datetime" })
  createdAt!: Date
}
