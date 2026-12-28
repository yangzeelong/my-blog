#!/usr/bin/env ruby
# frozen_string_literal: true

# 校验 _posts/ 下文章的命名与 front matter 规范。
# 仅使用 Ruby 标准库，供 CI 与本地共用。

require "yaml"
require "date"

POSTS_DIR   = "_posts"
TOPICS_FILE = "_data/topics.yml"

FILENAME_RE = /\A(\d{4}-\d{2}-\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*\.md\z/
DATE_RE     = /\A(\d{4}-\d{2}-\d{2}) \d{2}:\d{2}:\d{2} [+-]\d{4}\z/
REQUIRED    = %w[layout title date].freeze

def report(message, file = nil)
  if ENV["GITHUB_ACTIONS"] == "true" && file
    # GitHub Actions 注解要求单行，且 % \r \n 需要转义。
    text = message.to_s.gsub("%", "%25").gsub("\r", "%0D").gsub("\n", "%0A")
    puts "::error file=#{file}::#{text}"
  elsif file
    warn "ERROR #{file}: #{message}"
  else
    warn "ERROR: #{message}"
  end
end

unless File.directory?(POSTS_DIR)
  report("#{POSTS_DIR}/ 目录不存在")
  exit 1
end

unless File.file?(TOPICS_FILE)
  report("#{TOPICS_FILE} 不存在，无法校验分类")
  exit 1
end

topics = YAML.safe_load(File.read(TOPICS_FILE, encoding: "UTF-8"))
allowed_categories = Array(topics).map { |topic| topic["category"] }.compact
if allowed_categories.empty?
  report("#{TOPICS_FILE} 中没有解析到任何 category")
  exit 1
end

errors = 0
posts  = Dir.glob(File.join(POSTS_DIR, "*.md")).sort

posts.each do |path|
  name = File.basename(path)
  rel  = "#{POSTS_DIR}/#{name}"

  filename_match = FILENAME_RE.match(name)
  unless filename_match
    report("文件名应为 YYYY-MM-DD-slug.md，slug 仅限小写字母、数字和连字符", rel)
    errors += 1
    next
  end
  filename_date = filename_match[1]

  raw = File.read(path, encoding: "UTF-8")
  unless raw.start_with?("---\n", "---\r\n")
    report("缺少 front matter，文件必须以 --- 开头", rel)
    errors += 1
    next
  end

  parts = raw.split(/^---\s*$/, 3)
  if parts.length < 3
    report("front matter 未闭合，缺少结束的 ---", rel)
    errors += 1
    next
  end

  begin
    fm = YAML.safe_load(parts[1], permitted_classes: [Date, Time])
  rescue Psych::Exception => e
    report("front matter YAML 解析失败：#{e.message}", rel)
    errors += 1
    next
  end

  unless fm.is_a?(Hash)
    report("front matter 不是键值映射", rel)
    errors += 1
    next
  end

  REQUIRED.each do |key|
    value = fm[key]
    next unless value.nil? || (value.respond_to?(:empty?) && value.empty?)

    report("缺少必填字段 #{key}", rel)
    errors += 1
  end

  if fm["layout"] && fm["layout"] != "post"
    report("layout 必须是 post，当前为 #{fm['layout'].inspect}", rel)
    errors += 1
  end

  if fm["date"]
    date_match = DATE_RE.match(fm["date"].to_s)
    if date_match.nil?
      report("date 格式应为 YYYY-MM-DD HH:mm:ss +0800，当前为 #{fm['date'].to_s.inspect}", rel)
      errors += 1
    elsif date_match[1] != filename_date
      report("date 的日期部分 #{date_match[1]} 与文件名 #{filename_date} 不一致", rel)
      errors += 1
    end
  end

  categories = Array(fm["categories"]).compact
  if categories.empty?
    report("categories 不能为空，允许值：#{allowed_categories.join(', ')}", rel)
    errors += 1
  else
    categories.each do |category|
      next if allowed_categories.include?(category)

      report("未知分类 #{category.inspect}，允许值：#{allowed_categories.join(', ')}", rel)
      errors += 1
    end
  end
end

if errors.zero?
  puts "OK: #{posts.length} 篇文章通过校验"
else
  warn "FAILED: #{errors} 个问题"
  exit 1
end
