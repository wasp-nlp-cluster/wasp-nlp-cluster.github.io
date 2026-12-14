# Adds the entries of the feeds listed under `external_sources` in _config.yml as posts.
require "feedjira"
require "httparty"
require "jekyll"

module ExternalPosts
  class Generator < Jekyll::Generator
    safe true
    priority :high

    def generate(site)
      Array(site.config["external_sources"]).each do |source|
        entries = Feedjira.parse(HTTParty.get(source["rss_url"]).body).entries
        entries.each { |entry| add(site, source["name"], entry) }
      rescue StandardError => e
        # a feed that is down should not stop the site from being published
        Jekyll.logger.warn "External posts:", "#{source['name']} skipped (#{e.message})"
      end
    end

    private

    def add(site, name, entry)
      slug = Jekyll::Utils.slugify(entry.title.to_s)
      slug = Jekyll::Utils.slugify("#{name}-#{entry.url.split('/').last}") if slug.empty?
      doc = Jekyll::Document.new(
        site.in_source_dir("_posts/#{slug}.md"),
        site: site, collection: site.collections["posts"]
      )
      doc.data.merge!(
        "layout" => "post",
        "external_source" => name,
        "title" => entry.title,
        "description" => entry.summary,
        "date" => entry.published,
        "redirect" => entry.url,
        "sitemap" => false # the article itself lives on the other site
      )
      site.collections["posts"].docs << doc
    end
  end
end
